import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Parser, Store, DataFactory as rdf } from 'n3';
import SHACLValidator from 'rdf-validate-shacl';
import jsonld from 'jsonld';
import { parseStringPromise } from 'xml2js';
import { compileCheck } from '../dist/schematron-shacl.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const { families, detached, summary, vocabulary } = JSON.parse(read('out/schematron-coverage.json'));
const manifest = JSON.parse(read('.ciartifacts/source-manifest.json'));
const nn = rdf.namedNode;
const sh = local => nn('http://www.w3.org/ns/shacl#' + local);
const sch = local => nn(vocabulary + local);
const type = nn('http://www.w3.org/1999/02/22-rdf-syntax-ns#type');
const shapes = family => new Store(new Parser({ format: 'N-Triples' }).parse(
  read('out/nt/convenience/Schematron/' + family.source.replace(/\.sch$/, '.nt'))));

test('all staged sources are accounted for, with retired files excluded from execution', () => {
  const files = Object.keys(manifest.files).filter(f => f.endsWith('.sch')).map(f => f.slice('Schematron/'.length));
  assert.deepEqual([...new Set([...families.flatMap(f => f.documents), ...detached])].sort(), files.sort());
  assert.equal(detached.length, 118);
  assert.ok(detached.every(f => f.includes('/deleted/')));
  assert.equal(families.length, 9);
  assert.equal(families.flatMap(f => f.validators).length, 18);
  assert.deepEqual(summary, { concrete: 474, native: 474, shacl: 20, shaclExtension: 474 });
});

test('each published phase activates exactly the declared patterns', async () => {
  const { 'sch:schema': schema } = await parseStringPromise(read('.ciartifacts/Schematron/ISM/ISM_XML.sch'));
  const ism = families.find(f => f.source === 'ISM/ISM_XML.sch');
  assert.equal(schema['sch:phase'].length, 9);
  for (const phase of schema['sch:phase']) {
    const validator = ism.validators.find(v => v.file.endsWith('-' + phase.$.id + '-phase.xsl'));
    assert.deepEqual([...validator.patterns].sort(), phase['sch:active'].map(a => a.$.pattern).sort());
  }
});

test('unsupported targets and partial XPath expressions never emit misleading constraints', () => {
  const term = x => x || undefined;
  for (const [context, expression] of [['/', '@ism:createDate'], ['*[@ism:a]', "not(matches(@ism:a,'x'))"],
    ['*[@ism:a]', "matches(@ism:b,'x')"], ['*[@ism:a]', "matches(@ism:a,'x') or @ism:b"]]) {
    assert.equal(typeof compileCheck(context, expression, false, term), 'string');
  }
  assert.equal(compileCheck('*[@ism:a]', '@ism:b', true, term).max, 0);
});

for (const family of families) {
  test(family.source + ' preserves source text, hashes and executable shapes across RDF formats', async () => {
    const graph = shapes(family);
    const documents = graph.getSubjects(type, sch('SchematronDocument'));
    assert.equal(documents.length, family.documents.length);
    for (const doc of documents) {
      const path = 'Schematron/' + graph.getObjects(doc, sch('relativePath'))[0].value;
      assert.deepEqual(graph.getObjects(doc, sch('sourceXml')).map(o => o.value), [read('.ciartifacts/' + path)]);
      assert.deepEqual(graph.getObjects(doc, sch('sha256')).map(o => o.value), [manifest.files[path]]);
    }
    const signature = dataset => [...dataset].filter(q => q.predicate.value.startsWith(sh('').value))
      .map(q => JSON.stringify([q.subject.value, q.predicate.value, q.object.termType, q.object.value, q.object.datatype?.value])).sort();
    const expected = signature(graph);
    assert.ok(expected.length);
    for (const format of ['ttl', 'trig', 'jsonld']) {
      const source = read('out/' + format + '/convenience/Schematron/' + family.source.replace('.sch', '.' + format));
      const text = format === 'jsonld' ? await jsonld.toRDF(JSON.parse(source), { format: 'application/n-quads' }) : source;
      const observed = signature(new Parser().parse(text));
      assert.equal(observed.length, expected.length, format);
      expected.forEach((entry, i) => assert.equal(observed[i], entry, format));
    }
  });

  test(family.source + ' binds every concrete check and rejects every injected failure in SHACL', async () => {
    const graph = shapes(family);
    const rows = family.constraints.filter(c => !c.template);
    const main = family.validators.find(v => v.file === family.source.replace('.sch', '.xsl'));
    assert.deepEqual(main.constraints.slice().sort(), rows.map(c => c.id).sort());
    assert.ok(rows.length > 0);
    assert.equal(family.extensionShapes, rows.length);
    const run = nn('urn:test:run');
    for (const row of rows) {
      assert.equal(row.id.split('#').length, 2);
      assert.ok(graph.has(rdf.quad(nn(row.id), sch('enforcedBy'), nn(main.id))));
      const extension = nn(row.id + '/xpath-shape');
      assert.ok(graph.has(rdf.quad(nn(row.id), sch('extensionShape'), extension)));
      assert.ok(graph.has(rdf.quad(extension, sch('xpathAssertion'), nn(row.id))));
      assert.equal(graph.getObjects(nn(row.id), sch('translatedToShape')).length, row.status === 'translated' ? 1 : 0);
      assert.deepEqual(graph.getObjects(nn(row.id), sch('translationStatus')).map(o => o.value), [row.status]);
      // Isolate each shape and its dependencies. A swapped pair of links
      // would otherwise survive a test injecting every failure at once.
      const shape = nn(row.id + '/result-shape');
      assert.ok(graph.has(rdf.quad(nn(row.id), sch('resultShape'), shape)));
      const isolated = new Store();
      for (const subject of [shape, ...graph.getObjects(shape, sh('not'))]) {
        for (const dependency of [subject, ...graph.getObjects(subject, sh('property'))]) {
          isolated.addQuads(graph.getQuads(dependency, null, null, null));
        }
      }
      const data = new Store([rdf.quad(run, type, nn(family.runClass))]);
      const validateOne = () => new SHACLValidator(isolated).validate(data);
      assert.ok((await validateOne()).conforms, row.id);
      data.addQuad(run, sch('failedConstraint'), nn(row.id));
      const result = (await validateOne()).results;
      assert.deepEqual(result.map(r => r.sourceShape.value), [shape.value], row.id);
    }
    // Independent evidence-layer tests: a clean run, one missing activation,
    // then all failure IDs together. Check the exact set of reported shapes.
    const evidence = new Store([rdf.quad(run, type, nn(family.runClass)), rdf.quad(run, type, nn(main.id + '/Run'))]);
    for (const row of rows) evidence.addQuad(run, sch('activatedPattern'), nn(row.patternUri));
    const validate = () => new SHACLValidator(graph).validate(evidence);
    assert.ok((await validate()).conforms);
    const activation = rdf.quad(run, sch('activatedPattern'), nn(rows[0].patternUri));
    evidence.removeQuad(activation);
    assert.equal((await validate()).results.length, 1);
    evidence.addQuad(activation);
    for (const row of rows) evidence.addQuad(run, sch('failedConstraint'), nn(row.id));
    const failures = (await validate()).results;
    assert.deepEqual(failures.map(r => r.sourceShape.value + ':' + r.severity.value).sort(),
      rows.map(r => r.id + '/result-shape:' + sh(r.severity === 'warning' ? 'Warning' : 'Violation').value).sort());
  });
}
