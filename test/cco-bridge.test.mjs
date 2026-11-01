import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import jsonld from 'jsonld';
import oxigraph from 'oxigraph';

const bridge = JSON.parse(await readFile(new URL('../.ciartifacts/config/cco-marking-bridge.jsonld', import.meta.url), 'utf8'));
const ice = 'https://www.commoncoreontologies.org/ont00000958';
const rdfType = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';

async function bridgeStore(document = bridge) {
  const store = new oxigraph.Store();
  store.load(await jsonld.toRDF(document, { format: 'application/n-quads' }), { format: 'application/n-quads' });
  return store;
}

async function executeNtkRule(data, document = bridge) {
  const shapes = await bridgeStore(document);
  const rules = shapes.query(`
    PREFIX sh: <http://www.w3.org/ns/shacl#>
    SELECT ?target ?query WHERE {
      ?shape a sh:NodeShape ; sh:targetNode ?target ; sh:rule ?rule .
      ?rule a sh:SPARQLRule ; sh:construct ?query .
    }
  `);
  assert.equal(rules.length, 1);
  const store = new oxigraph.Store();
  store.load(data, { format: 'text/turtle' });
  // Exercise the packaged query with the SHACL target prebound. This is a
  // SPARQL execution test, not an implementation of the SHACL-AF scheduler.
  const query = rules[0].get('query').value.replace(/\$this\b/g, rules[0].get('target').toString());
  return store.query(query);
}

const prefixes = `
  @prefix ex: <https://example.org/> .
  @prefix ntk: <https://ns.dni.ic.gov/ntk#> .
  @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
`;

test('only classification supplies the ISM subject type; the other markings alone do not', async () => {
  const store = await bridgeStore();
  store.load(`
    @prefix ism: <https://ns.dni.ic.gov/ism#> .
    @prefix ex: <https://example.org/> .
    ex:content ism:classification "S" .
    ex:ownerOnly ism:ownerProducer "USA" .
    ex:sciOnly ism:SCIcontrols "SI" .
    ex:sarOnly ism:SARIdentifier "example" .
    ex:complianceOnly ism:compliesWith "USGov" .
  `, { format: 'text/turtle' });
  const result = store.query(`
    CONSTRUCT { ?subject a <${ice}> }
    WHERE { ?property <http://www.w3.org/2000/01/rdf-schema#domain> <${ice}> .
            ?subject ?property ?object }
  `);
  assert.deepEqual(result.map(q => q.subject.value), ['https://example.org/content']);
});

test('NTK rule types subjects using arbitrary predicates with the explicit Access range', async () => {
  const result = await executeNtkRule(prefixes + `
    ex:firstPredicate rdfs:range ntk:Access .
    ex:secondPredicate rdfs:range ntk:Access .
    ex:content ex:firstPredicate ex:requirement, ex:otherRequirement .
    _:portion ex:secondPredicate ex:requirement .
  `);
  assert.equal(result.length, 2);
  assert.ok(result.some(q => q.subject.value === 'https://example.org/content'));
  assert.ok(result.some(q => q.subject.termType === 'BlankNode'));
  for (const quad of result) {
    assert.equal(quad.predicate.value, rdfType);
    assert.equal(quad.object.value, ice);
    assert.notEqual(quad.subject.value, 'https://example.org/requirement');
  }
});

test('NTK rule requires both a matching range declaration and a use of the predicate', async () => {
  const result = await executeNtkRule(prefixes + `
    ex:unusedPredicate rdfs:range ntk:Access .
    ex:wrongRange rdfs:range ntk:ExternalAccess .
    ex:content ex:wrongRange ex:requirement ; ex:undeclared ex:requirement .
    ex:requirement a ntk:Access .
    ex:subclass rdfs:subClassOf ntk:Access .
    ex:narrowPredicate rdfs:range ex:subclass .
    ex:other ex:narrowPredicate ex:requirement .
  `);
  assert.deepEqual(result, []);
});

test('NTK rule follows the normalized context when a consumer uses a custom namespace', async () => {
  const custom = structuredClone(bridge);
  custom['@context'].ntk = 'https://example.org/custom/ntk#';
  const result = await executeNtkRule(prefixes + `
    ex:customPredicate rdfs:range <https://example.org/custom/ntk#Access> .
    ex:content ex:customPredicate ex:requirement .
    ex:oldPredicate rdfs:range ntk:Access .
    ex:oldContent ex:oldPredicate ex:requirement .
  `, custom);
  assert.deepEqual(result.map(q => q.subject.value), ['https://example.org/content']);
});
