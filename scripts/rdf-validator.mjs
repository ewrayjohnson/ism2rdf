import { readFileSync } from 'node:fs';
import { Store, Parser } from 'n3';
import SHACLValidator from 'rdf-validate-shacl';
import Saxon from 'saxon-js';
import { documentView, sch } from './rdf-document.mjs';

const read = file => readFileSync(new URL('../out/rdf-validation/' + file, import.meta.url), 'utf8');
export const parseGraph = text => new Store(new Parser({ format: 'N-Triples' }).parse(text));

// The adapter implements one SHACL extension. The XPath runtime shares one
// evaluation across all constraints on a document. Its input is exclusively
// the ordered RDF instance and the trusted compiled bundle of RDF references.
export function loadValidator(file) {
  if (!/^[\w-]+\/[\w-]+\.xsl$/.test(file)) throw new Error('Invalid profile');
  const dir = file.split('/')[0] + '/';
  const { ids, references, profiles } = JSON.parse(read(dir + 'bindings.json'));
  const profile = profiles.find(p => p.file === file);
  if (!profile) throw new Error('Unknown profile ' + file);
  const active = new Set(profile.ids);
  if (!active.size || profile.modes.some(m => !m)) throw new Error('Missing rule or dispatch mode');
  const program = JSON.parse(read(dir + 'rules.sef.json'));
  const shapes = parseGraph(read(dir + 'shapes.nt'));
  const component = sch('XPathConstraintComponent');
  const vocabulary = [component, sch('assertionParameter')].flatMap(node => shapes.getQuads(node, null, null, null));
  for (const { subject, object } of shapes.getQuads(null, sch('xpathAssertion'), null, null)) {
    if (!active.has(object.value)) shapes.removeQuads(shapes.getQuads(subject, null, null, null));
  }
  const pool = new Map(references.map(path => [path, documentView(parseGraph(read('references/' + path + '.nt'))).doc]));
  const modes = profile.modes.join(' ');
  return async function validate(graph, referenceGraphs = new Map()) {
    const { doc, nodes } = documentView(graph);
    const failures = new Map();
    const evaluated = new Set();
    const applications = new Map();
    const checked = new Set();
    const validator = new SHACLValidator(shapes, {
      constraintVocabularies: [() => vocabulary],
      constraintValidators: [{
        xpath: {
          component,
          validate(context, focus, value, constraint) {
            const id = constraint.getParameterValue(sch('xpathAssertion')).value;
            if (!focus.equals(nodes[0]) || !active.has(id)) throw new Error('Unexpected constraint target');
            if (!checked.size) {
              const documentPool = {};
              for (const [path, original] of pool) {
                documentPool['urn:edhxml2rdf:reference:' + path] = referenceGraphs.has(path) ?
                  documentView(referenceGraphs.get(path)).doc : original;
              }
              const result = Saxon.transform({ stylesheetInternal: program, sourceNode: doc,
                stylesheetParams: { modes }, documentPool, destination: 'serialized' });
              for (const token of (result.principalResult ?? '').trim().split(/\s+/).filter(Boolean)) {
                const [key, position] = token.split(':');
                const assertion = ids[key];
                if (!active.has(assertion)) throw new Error('Unexpected assertion ' + key);
                evaluated.add(assertion);
                applications.set(assertion, (applications.get(assertion) ?? 0) + 1);
                if (position === undefined) continue;
                if (!nodes[position]) throw new Error('Unknown focus position ' + position);
                if (!failures.has(assertion)) failures.set(assertion, []);
                failures.get(assertion).push({ value: nodes[position] });
              }
            }
            checked.add(id);
            return failures.get(id) ?? [];
          },
        },
      }],
    });
    const report = await validator.validate(graph);
    if (checked.size !== active.size || !checked.size) throw new Error('Incomplete SHACL extension dispatch');
    return { report, evaluated, applications, nodes };
  };
}
