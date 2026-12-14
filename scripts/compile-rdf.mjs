// Trusted build step. Compile expressions from the generated rule graphs,
// never from a submitted instance. No publisher validator is loaded here.
import { readFileSync, mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { Parser, Store, Writer, DataFactory } from 'n3';
import Saxon from 'saxon-js';
import { digest } from '../dist/schematron-validation.js';
import { sch, project } from './rdf-document.mjs';

const read = path => readFileSync(path, 'utf8');
const coverage = JSON.parse(read('out/schematron-coverage.json'));
const manifest = JSON.parse(read('.ciartifacts/source-manifest.json'));
const output = 'out/rdf-validation';
const nt = quads => new Writer({ format: 'N-Triples' }).quadsToString([...quads]);
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const { literal, namedNode } = DataFactory;
const sh = name => namedNode('http://www.w3.org/ns/shacl#' + name);

function compile(family, temp) {
  const graph = new Store(new Parser({ format: 'N-Triples' }).parse(
    read('out/nt/convenience/Schematron/' + family.source.replace(/\.sch$/, '.nt'))));
  function one(values) {
    if (values.length !== 1) throw new Error('Expected one graph binding, found ' + values.length);
    return values[0];
  }
  const get = (owner, name) => one(graph.getObjects(owner, sch(name), null));
  const root = one(graph.getSubjects(sch('relativePath'), literal(family.source), null));
  const source = get(root, 'sourceXml').value;
  if (digest(Buffer.from(source)) !== manifest.files['Schematron/' + family.source]) throw new Error('Unverified schema');
  const schema = Saxon.getPlatform().parseXmlFromString(source);
  const elements = tag => {
    const nodes = [];
    for (let n = schema.documentElement.firstChild; n; n = n.nextSibling) {
      if (n.nodeName === tag) nodes.push(n);
    }
    return nodes;
  };
  const namespaces = new Map([['xs', 'http://www.w3.org/2001/XMLSchema'], ['xsd', 'http://www.w3.org/2001/XMLSchema']]);
  for (const n of elements('sch:ns')) namespaces.set(n.getAttribute('prefix'), n.getAttribute('uri'));
  const declarations = [...namespaces].map(([prefix, uri]) => 'xmlns:' + prefix + '="' + escape(uri) + '"').join(' ');
  const functions = elements('xsl:function').map(f => Saxon.serialize(f).replace(/^<\?xml[^>]+>/, '')).join('\n');
  const variables = owner => graph.getObjects(owner, sch('hasVariable'), null)
    // Local declarations precede variables inherited through sch:extends.
    .sort((a, b) => Number(b.value.startsWith(owner.value + '/')) - Number(a.value.startsWith(owner.value + '/')) ||
      Number(a.value.split('-').pop()) - Number(b.value.split('-').pop()))
    .map(v => '<xsl:variable name="' + escape(get(v, 'variableName').value) +
      '" select="' + escape(get(v, 'variableValue').value) + '"/>').join('\n');
  const rows = family.constraints.filter(r => !r.template);
  if (!rows.length || rows.length !== family.extensionShapes) throw new Error('Incomplete extension coverage for ' + family.source);
  const patterns = new Map();
  const shapes = new Store();
  const addSubject = subject => shapes.addQuads(graph.getQuads(subject, null, null, null));
  addSubject(sch('XPathConstraintComponent'));
  addSubject(sch('assertionParameter'));
  for (const [index, row] of rows.entries()) {
    const id = namedNode(row.id);
    const rule = one(graph.getSubjects(sch('hasAssert'), id, null));
    const pattern = one(graph.getSubjects(sch('hasRule'), rule, null));
    const shape = get(id, 'extensionShape');
    if (get(shape, 'xpathAssertion').value !== row.id || pattern.value !== row.patternUri ||
        get(rule, 'context').value !== row.context || get(id, 'test').value !== row.test ||
        graph.getObjects(shape, sh('targetClass'), null)[0]?.value !== sch('Document').value) {
      throw new Error('Inconsistent rule graph ' + row.id);
    }
    addSubject(shape);
    if (!patterns.has(pattern.value)) patterns.set(pattern.value, new Map());
    const group = patterns.get(pattern.value);
    if (!group.has(rule.value)) group.set(rule.value, []);
    group.get(rule.value).push({ index, expression: get(id, 'test').value });
  }
  let dispatch = '', templates = '';
  let seq = 0;
  const modes = new Map();
  for (const rules of patterns.values()) {
    const mode = 'p' + seq++;
    for (const checks of rules.values()) {
      for (const { index } of checks) modes.set(rows[index].id, mode);
    }
    dispatch += '<xsl:if test="contains(concat(\' \', $modes, \' \'), \' ' + mode + ' \')">' +
      '<xsl:apply-templates select="." mode="' + mode + '"/></xsl:if>';
    const descend = '<xsl:apply-templates select="*" mode="' + mode + '"/>';
    templates += '<xsl:template match="/|*" priority="-1" mode="' + mode + '">' + descend + '</xsl:template>';
    // Schematron selects the first matching rule in each pattern. Assertions
    // within that rule share the same ordered variable bindings.
    let priority = rules.size;
    for (const [rule, checks] of rules) {
      templates += '<xsl:template mode="' + mode + '" priority="' + priority-- + '" match="' +
        escape(get(rule, 'context').value) + '">' + variables(namedNode(rule));
      for (const { index, expression } of checks) {
        templates += '<xsl:value-of select="' + index + '"/><xsl:if test="not(' + escape(expression) +
          ')"><xsl:text>:</xsl:text><xsl:value-of select="count(preceding::*) + count(ancestor-or-self::*)"/></xsl:if><xsl:text> </xsl:text>';
      }
      templates += descend + '</xsl:template>';
    }
  }
  const references = new Set();
  const stylesheet = ('<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="3.0" ' +
    declarations + '><xsl:output method="text"/><xsl:param name="modes" required="yes"/>' + functions + variables(get(root, 'definesSchema')) +
    '<xsl:template match="/">' + dispatch + '</xsl:template>' + templates + '</xsl:stylesheet>')
    .replace(/document\('\.\.\/\.\.\/([\w./-]+)'\)/g, (_, path) => {
      if (!manifest.files[path]) throw new Error('Unregistered reference ' + path);
      references.add(path);
      return "document('urn:edhxml2rdf:reference:" + path + "')";
    });
  if (/document\((?!'urn:edhxml2rdf:reference:)/.test(stylesheet)) throw new Error('Unresolved document lookup');
  const folder = join(output, family.source.split('/')[0]);
  mkdirSync(folder, { recursive: true });
  const file = join(temp, 'rules.xsl');
  writeFileSync(file, stylesheet);
  execFileSync(process.execPath, [createRequire(import.meta.url).resolve('xslt3'), '-xsl:' + file,
    '-export:' + join(folder, 'rules.sef.json'), '-nogo'], { stdio: 'inherit' });
  for (const path of references) {
    const bytes = readFileSync('.ciartifacts/' + path);
    if (digest(bytes) !== manifest.files[path]) throw new Error('Source drift ' + path);
    const dest = join(output, 'references', path + '.nt');
    mkdirSync(join(dest, '..'), { recursive: true });
    writeFileSync(dest, nt(project(bytes.toString('utf8'))));
  }
  writeFileSync(join(folder, 'shapes.nt'), nt(shapes));
  writeFileSync(join(folder, 'bindings.json'), JSON.stringify({
    ids: rows.map(r => r.id), references: [...references], profiles: family.validators.map(v => ({
      file: v.file, ids: v.constraints, modes: [...new Set(v.constraints.map(id => modes.get(id)))],
    })),
  }));
  console.log(family.source, rows.length, 'assertions,', references.size, 'reference graphs');
}

const temp = mkdtempSync(join(tmpdir(), 'rdf-compile-'));
try {
  for (const family of coverage.families) compile(family, temp);
} finally {
  rmSync(temp, { recursive: true, force: true });
}
