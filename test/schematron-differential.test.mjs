import assert from 'node:assert/strict';
import test from 'node:test';
import { cpSync, mkdirSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import Saxon from 'saxon-js';
import { parseStringPromise } from 'xml2js';
import { DataFactory, Writer } from 'n3';
import { project, sch, documentView } from '../scripts/rdf-document.mjs';
import { loadValidator, parseGraph } from '../scripts/rdf-validator.mjs';
import { checkKey, eventIndex } from '../dist/schematron-validation.js';
import { probes, otherFamilies, otherPositive, prohibitions } from './fixtures/schematron-probes.mjs';
import { companionCases, taxonomyPath, restrictedGroup } from './fixtures/reference-cases.mjs';

const { families } = JSON.parse(readFileSync('out/schematron-coverage.json'));
const fixture = readFileSync('test/fixtures/schematron-cases.xml', 'utf8');
const read = file => readFileSync(file, 'utf8');
const roundTrip = xml => parseGraph(new Writer({ format: 'N-Triples' }).quadsToString([...project(xml)].reverse()));
const platform = Saxon.getPlatform();

function publisher(file, dir) {
  const sef = join(dir, file.split('/')[1] + '.json');
  execFileSync(process.execPath, [createRequire(import.meta.url).resolve('xslt3'),
    '-xsl:.ciartifacts/Schematron/' + file, '-export:' + sef, '-nogo']);
  const stylesheetInternal = JSON.parse(read(sef));
  return async (xml, refs) => {
    const documentPool = {};
    for (const [path, source] of refs) {
      documentPool[pathToFileURL('.ciartifacts/' + path).href] = platform.parseXmlFromString(source);
    }
    const result = Saxon.transform({ stylesheetInternal, sourceText: xml, documentPool, destination: 'serialized' });
    const parsed = await parseStringPromise(result.principalResult, { explicitChildren: true, preserveChildrenOrder: true });
    return parsed['svrl:schematron-output'].$$;
  };
}

// Compare individual occurrences, not just an unordered list of failed IDs.
function locations(xml) {
  const paths = [''];
  function visit(parent, path) {
    const counts = new Map();
    for (let n = parent.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 1) continue;
      const name = n.namespaceURI ? '*:' + n.localName + "[namespace-uri()='" + n.namespaceURI + "']" : n.localName;
      counts.set(name, (counts.get(name) ?? 0) + 1);
      const next = path + '/' + name + '[' + counts.get(name) + ']';
      paths.push(next);
      visit(n, next);
    }
  }
  visit(platform.parseXmlFromString(xml), '');
  // The publisher's full-path template reports the root element for '/'.
  paths[0] = paths[1];
  return paths;
}

function casesFor(family, rows) {
  const cases = [];
  for (const [pattern, [bad, good]] of Object.entries(prohibitions)) {
    const target = rows.find(r => r.pattern === pattern);
    if (!target) continue;
    cases.push([pattern + '/present', bad, new Map(), target.id],
      [pattern + '/absent', good, new Map(), target.id]);
  }
  cases.push(['paired', fixture]);
  const { old, obsolete } = companionCases(rows);
  if (old.size) cases.push(['old references', fixture, old]);
  if (family.source.startsWith('ISM/')) {
    for (const [name, xml] of Object.entries(probes)) {
      if (name === 'booleans') continue; // The default stylesheet casts before issuing a type diagnostic.
      cases.push([name, xml, name.endsWith('Codes') ? obsolete : new Map()]);
    }
    cases.push(['missing taxonomy root', probes.taxonomy, new Map([[taxonomyPath, '<missing/>']])],
      ['restricted group', probes.taxonomy, new Map([[taxonomyPath, restrictedGroup]])]);
  } else {
    cases.push(['other', otherFamilies], ['other positive', otherPositive]);
    if (family.source.startsWith('IC-EDH/')) {
      for (const name of ['internal', 'external']) cases.push([name, read('test/fixtures/IC-EDH/' + name + '_edh.xml')]);
    }
  }
  return cases;
}

test('every concrete assertion produces the same failure in published XML and independent RDF evaluation', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'edh-oracle-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const failed = new Map();
  const passed = new Map();
  const avoided = new Map();
  const all = families.flatMap(f => f.constraints.filter(c => !c.template));
  for (const family of families) {
    const rows = family.constraints.filter(c => !c.template);
    const index = eventIndex(rows);
    const contexts = new Map();
    for (const [key, row] of index) {
      const [pattern, context] = JSON.parse(key);
      const match = checkKey(pattern, context, '', '');
      if (!contexts.has(match)) contexts.set(match, new Set());
      contexts.get(match).add(row.id);
    }
    const main = family.source.replace('.sch', '.xsl');
    const inputs = new Map([[main, casesFor(family, rows)]]);
    if (family.source === 'ISM/ISM_XML.sch') {
      inputs.set('ISM/ISM_XML-TYPECHECK-phase.xsl', [['bad boolean', probes.booleans], ['paired', fixture]]);
    }
    for (const [file, cases] of inputs) {
      const reference = publisher(file, dir);
      const validate = loadValidator(file);
      for (const [name, xml, refs = new Map(), prohibition] of cases) {
        const events = await reference(xml, refs);
        const paths = locations(xml);
        const expected = [];
        const applications = new Map();
        const witness = { file, name };
        let pattern, context;
        for (const event of events) {
          if (event['#name'] === 'svrl:active-pattern') pattern = event.$.id;
          if (event['#name'] === 'svrl:fired-rule') {
            context = event.$.context;
            const ids = contexts.get(checkKey(pattern, context, '', ''));
            assert.ok(ids, pattern + ' ' + context);
            for (const id of ids) applications.set(id, (applications.get(id) ?? 0) + 1);
          }
          if (event['#name'] !== 'svrl:failed-assert') continue;
          const row = index.get(checkKey(pattern, context, event.$.test, 'Assert'));
          assert.ok(row, pattern + ' in ' + name);
          if (!failed.has(row.id)) failed.set(row.id, witness);
          expected.push([row.id, event.$.role || event.$.flag || 'error', event.$.location]);
        }
        if (prohibition) {
          const count = name.endsWith('/present') ? 1 : 0;
          assert.equal(applications.get(prohibition) ?? 0, count, name);
          assert.equal(expected.filter(e => e[0] === prohibition).length, count, name);
          if (count) failed.set(prohibition, witness);
          else avoided.set(prohibition, witness);
        }
        const overrides = new Map([...refs].map(([path, source]) => [path, roundTrip(source)]));
        const { report, applications: checked, nodes } = await validate(roundTrip(xml), overrides);
        assert.deepEqual(checked, applications, file + ' ' + name + ' application counts');
        const actual = report.results.map(result => [
          result.sourceShape.value.replace(/\/xpath-shape$/, ''),
          result.severity.value.endsWith('#Warning') ? 'warning' : 'error',
          paths[nodes.findIndex(node => node.equals(result.value))],
        ]);
        const sort = list => list.map(x => JSON.stringify(x)).sort();
        assert.deepEqual(sort(actual), sort(expected), file + ' ' + name);
        for (const { id } of rows) {
          const count = applications.get(id) ?? 0;
          const errors = expected.filter(e => e[0] === id).length;
          assert.ok(errors <= count);
          if (count > errors && !passed.has(id)) passed.set(id, witness);
        }
      }
    }
  }
  t.diagnostic('Distinct assertions with failures: ' + failed.size + ', with passing occurrences: ' + passed.size);
  assert.equal(all.length, 474);
  assert.deepEqual(all.filter(c => !failed.has(c.id)).map(c => c.id), []);
  // These rules prohibit their own triggering context. For the two roll-up
  // checks, dcTagsFound already excludes tokens present on the banner.
  assert.deepEqual(all.filter(c => !passed.has(c.id)).map(c => c.pattern).sort(), Object.keys(prohibitions).sort());
  for (const c of all.filter(c => !passed.has(c.id))) assert.ok(avoided.has(c.id));
  writeFileSync('out/schematron-conformance.json', JSON.stringify(all.map(({ id, pattern }) => ({
    id, pattern, failure: failed.get(id), pass: passed.get(id), forbiddenContextAbsent: passed.has(id) ? undefined : avoided.get(id),
  })), null, 2) + '\n');
});

test('the extension reads RDF changes and rejects broken order even without an XML instance', async () => {
  const graph = project('<d xmlns:a="urn:us:gov:ic:authcat" a:CESVersion="201804"/>');
  const validate = loadValidator('AUTHCAT/AUTHCAT_XML.xsl');
  assert.ok((await validate(graph)).report.conforms);
  const version = graph.getQuads(null, 'https://ns.dni.ic.gov/authcat#CESVersion', null, null)[0];
  graph.removeQuad(version);
  graph.addQuad(version.subject, version.predicate, DataFactory.literal('199901'));
  assert.equal((await validate(graph)).report.results.length, 1);
  graph.removeQuads(graph.getQuads(null, sch('position'), null, null));
  assert.throws(() => documentView(graph), /position/);
});

test('standalone RDF validation uses only the compiled rules, N-Triples and runtime dependencies', t => {
  const dir = mkdtempSync('out/isolated-rdf-');
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'scripts'));
  for (const file of ['validate-rdf.mjs', 'rdf-document.mjs', 'rdf-validator.mjs']) {
    cpSync('scripts/' + file, join(dir, 'scripts', file));
  }
  cpSync('out/rdf-validation', join(dir, 'out/rdf-validation'), { recursive: true });
  const script = ['scripts/validate-rdf.mjs', 'IC-EDH/IC-EDH_XML.xsl', 'input.nt'];
  const graph = roundTrip(read('test/fixtures/IC-EDH/internal_edh.xml'));
  const save = () => writeFileSync(join(dir, 'input.nt'), new Writer({ format: 'N-Triples' }).quadsToString([...graph]));
  save();
  const run = () => execFileSync(process.execPath, script, { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
  assert.match(run(), /#conforms> "true"/);
  const roles = graph.getQuads(null, 'https://ns.dni.ic.gov/edh#role', DataFactory.literal('Custodian'), null);
  assert.ok(roles.length);
  graph.removeQuads(roles);
  save();
  assert.throws(run, e => e.status === 1 && e.stdout.includes('IC-EDH-ID-00015'));
  rmSync(join(dir, 'out/rdf-validation/references'), { recursive: true, force: true });
  assert.throws(run, e => e.status === 2 && !e.stdout);
});
