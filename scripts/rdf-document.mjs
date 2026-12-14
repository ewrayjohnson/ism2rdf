import { DataFactory, Store } from 'n3';
import Saxon from 'saxon-js';

const { namedNode: iri, literal } = DataFactory;
export const sch = name => iri('https://ns.dni.ic.gov/ism2rdf/schematron#' + name);
export const type = iri('http://www.w3.org/1999/02/22-rdf-syntax-ns#type');
const platform = Saxon.getPlatform();
const ic = 'urn:us:gov:ic:';
const base = 'https://ns.dni.ic.gov/';
const other = 'urn:edhxml2rdf:name:';
const stringType = 'http://www.w3.org/2001/XMLSchema#string';

// Qualified attributes remain ordinary RDF predicates. Unqualified names
// and foreign namespaces get a reversible encoding, including the empty URI.
function term(node) {
  const ns = node.namespaceURI || '';
  return iri((ns.startsWith(ic) ? base + ns.slice(ic.length).replaceAll(':', '/') :
    other + encodeURIComponent(ns)) + '#' + node.localName);
}

export function project(xml) {
  if (/<!DOCTYPE/i.test(xml)) throw new Error('DOCTYPE is outside the projection profile');
  const doc = platform.parseXmlFromString(xml);
  const graph = new Store();
  let sequence = 0;
  const root = iri('urn:edhxml2rdf:document');
  graph.addQuad(root, type, sch('Document'));
  function visit(parent, container) {
    let position = 0;
    for (let item = container.firstChild; item; item = item.nextSibling) {
      if (![1, 3, 4].includes(item.nodeType) || (container === doc && item.nodeType !== 1)) continue;
      const node = iri('urn:edhxml2rdf:node:' + ++sequence);
      graph.addQuad(parent, sch('child'), node);
      graph.addQuad(node, sch('position'), literal(String(++position)));
      if (item.nodeType !== 1) {
        graph.addQuad(node, sch('text'), literal(item.nodeValue));
        continue;
      }
      graph.addQuad(node, type, term(item));
      for (let i = 0; i < item.attributes.length; i++) {
        const attr = item.attributes[i];
        if (attr.namespaceURI !== 'http://www.w3.org/2000/xmlns/') {
          graph.addQuad(node, term(attr), literal(attr.value));
        }
      }
      visit(node, item);
    }
  }
  visit(root, doc);
  return graph;
}

// Build an XPath data model directly from triples. No XML instance or
// SVRL input is consulted. The map retains RDF identity for sh:value.
export function documentView(graph) {
  const doc = platform.createDocument();
  const nodes = graph.getSubjects(type, sch('Document'), null);
  if (nodes.length !== 1 || nodes[0].termType !== 'NamedNode') throw new Error('Expected one projected document');
  const root = nodes[0];
  const seen = new Set([root.value]);
  const prefixes = new Map([['http://www.w3.org/XML/1998/namespace', 'xml']]);
  function name(term) {
    const [stem, local, extra] = term.value.split('#');
    if (term.termType !== 'NamedNode' || !local || extra !== undefined ||
        !/^[\p{L}_][\p{L}\p{N}_.-]*$/u.test(local)) throw new Error('Invalid name ' + term.value);
    let ns;
    if (stem.startsWith(base)) ns = ic + stem.slice(base.length).replaceAll('/', ':');
    else if (stem.startsWith(other)) ns = decodeURIComponent(stem.slice(other.length));
    else throw new Error('Unknown name ' + term.value);
    if (!prefixes.has(ns)) prefixes.set(ns, 'p' + prefixes.size);
    return [ns, ns ? prefixes.get(ns) + ':' + local : local];
  }
  function string(value) {
    if (value.datatype?.value !== stringType) throw new Error('Expected a lexical string');
    return value.value;
  }
  function visit(parent, container) {
    const ordered = [];
    for (const child of graph.getObjects(parent, sch('child'), null)) {
      const values = graph.getObjects(child, sch('position'), null);
      if (values.length !== 1 || !/^[1-9]\d*$/.test(string(values[0]))) throw new Error('Invalid position');
      ordered.push([Number(values[0].value), child]);
    }
    ordered.sort(([a], [b]) => a - b);
    if (container === doc && ordered.length !== 1) throw new Error('Expected one root element');
    for (const [i, [pos, child]] of ordered.entries()) {
      if (pos !== i + 1 || child.termType !== 'NamedNode' || seen.has(child.value)) {
        throw new Error('Invalid child identity or order');
      }
      seen.add(child.value);
      const triples = graph.getQuads(child, null, null, null);
      const text = graph.getObjects(child, sch('text'), null);
      if (text.length) {
        if (container === doc || triples.length !== 2) throw new Error('Invalid text node');
        container.appendChild(doc.createTextNode(string(text[0])));
        continue;
      }
      const classes = graph.getObjects(child, type, null);
      if (classes.length !== 1) throw new Error('Expected one element class');
      const element = doc.createElementNS(...name(classes[0]));
      const attrs = new Set();
      for (const { predicate, object } of triples) {
        if ([type, sch('position'), sch('child')].some(p => p.equals(predicate))) continue;
        const attr = doc.createAttributeNS(...name(predicate));
        if (attrs.has(attr.nodeName)) throw new Error('Repeated attribute ' + attr.nodeName);
        attrs.add(attr.nodeName);
        attr.nodeValue = attr.value = string(object);
        element.setAttributeNode(attr);
      }
      nodes.push(child);
      container.appendChild(element);
      visit(child, element);
    }
  }
  visit(root, doc);
  if (graph.getQuads(root, null, null, null).length !== 2 || graph.getSubjects(null, null, null).length !== seen.size ||
      graph.getGraphs(null, null, null).some(g => g.termType !== 'DefaultGraph')) throw new Error('Unexpected projection triples');
  return { doc, nodes };
}
