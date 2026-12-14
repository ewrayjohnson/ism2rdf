import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync } from 'node:fs';
import { parseStringPromise } from 'xml2js';
import jsonld from 'jsonld';
import { Parser, Store, DataFactory as rdf } from 'n3';
import SHACLValidator from 'rdf-validate-shacl';
import { loadValidator } from '../scripts/rdf-validator.mjs';
import { project as projectOrdered } from '../scripts/rdf-document.mjs';

const fixture = 'test/fixtures/schematron-cases.xml';
const { families, vocabulary } = JSON.parse(readFileSync('out/schematron-coverage.json'));
const nn = rdf.namedNode;
const execute = file => promisify(execFile)(process.execPath, ['scripts/validate-schematron.mjs', file, fixture]);

// Independent, element-preserving projection of the paired probes.
const { cases } = await parseStringPromise(readFileSync(fixture), { explicitChildren: true, preserveChildrenOrder: true });
const projection = new Store();
function term(name) {
  const [prefix, local] = name.split(':');
  return nn(cases.$['xmlns:' + prefix].replace('urn:us:gov:ic:', 'https://ns.dni.ic.gov/') + '#' + local);
}
function project(parent, children) {
  const counts = new Map();
  for (const child of children ?? []) {
    const name = child['#name'];
    counts.set(name, (counts.get(name) ?? 0) + 1);
    const node = nn(parent.value + '/' + name + '/' + counts.get(name));
    projection.addQuad(parent, nn(vocabulary + 'child'), node);
    if (name.includes(':')) projection.addQuad(node, nn('http://www.w3.org/1999/02/22-rdf-syntax-ns#type'), term(name));
    for (const [key, value] of Object.entries(child.$ ?? {})) projection.addQuad(node, term(key), rdf.literal(value));
    project(node, child.$$);
  }
}
project(nn('urn:cases'), cases.$$);

test('unknown validator fails without issuing a conformance report', async () => {
  await assert.rejects(execute('ISM/unknown.xsl'), e => e.code === 2 && !e.stdout && /No generated/.test(e.stderr));
});

async function run(validator) {
  const { stdout, code = 0 } = await execute(validator.file).catch(error => {
    if (error.code !== 1 || !error.stdout) throw error;
    return error;
  });
  const report = JSON.parse(stdout);
  assert.equal(code, report.result.some(r => r.severity !== 'warning') ? 1 : 0);
  assert.equal(report.validatorSha256, validator.sha256);
  assert.equal(report.activatedPattern.length, validator.patterns.length);
  assert.ok(report.result.every(r => validator.constraints.includes(r.constraint['@id']) && r.location && r.text));
  return report;
}

function expected(rows, suffix) {
  return rows.map(row => row.id + suffix + (row.severity === 'warning' ? 'Warning' : 'Violation')).sort();
}
function actual(report) {
  return report.results.map(r => r.sourceShape.value + r.severity.value.split('#').pop()).sort();
}
const events = rows => rows.map(r => [r.constraint['@id'], r.location, r.severity, r.text]).sort();

for (const family of families) {
  test(family.source + ' published SVRL agrees with direct SHACL and JSON-LD evidence', async () => {
    const main = family.validators.find(v => v.file === family.source.replace('.sch', '.xsl'));
    const report = await run(main);
    const filename = 'out/nt/convenience/Schematron/' + family.source.replace('.sch', '.nt');
    const shapes = new Store(new Parser({ format: 'N-Triples' }).parse(readFileSync(filename, 'utf8')));
    const validate = data => new SHACLValidator(shapes).validate(data);
    const failed = family.constraints.filter(c => report.result.some(r => r.constraint['@id'] === c.id));
    const quads = await jsonld.toRDF(report, { format: 'application/n-quads' });
    const evidence = new Store(new Parser({ format: 'N-Quads' }).parse(quads));
    assert.deepEqual(actual(await validate(evidence)), expected(failed, '/result-shape'));

    const direct = family.constraints.filter(c => c.status === 'translated');
    for (const row of direct) {
      const matches = report.result.filter(r => r.constraint['@id'] === row.id);
      assert.equal(matches.length, 1, row.id);
      assert.match(matches[0].location, /\[2\]$/);
    }
    const result = await validate(projection);
    assert.deepEqual(actual(result), expected(direct, '/shape-property'));
    assert.ok(result.results.every(r => r.focusNode.value.endsWith('/2')));
    if (family.source === 'ISM/ISM_XML.sch') {
      for (const id of ['ISM-ID-00236', 'ISM-ID-00416']) assert.ok(failed.some(c => c.pattern === id));
    }
    for (const phase of family.validators.filter(v => v !== main)) {
      const filtered = report.result.filter(r => phase.constraints.includes(r.constraint['@id']));
      assert.deepEqual(events((await run(phase)).result), events(filtered), phase.file);
      const rdfRun = await loadValidator(phase.file)(projectOrdered(readFileSync(fixture, 'utf8')));
      const matched = filtered.map(r => family.constraints.find(c => c.id === r.constraint['@id']));
      assert.deepEqual(actual(rdfRun.report), expected(matched, '/xpath-shape'), phase.file);
    }
  });
}
