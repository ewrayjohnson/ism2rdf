import { readFileSync } from 'node:fs';

// In-memory companion XML releases. Never overwrite a published dependency.
// These tests change data, not the validator, its conditions or its results.
export const taxonomyPath = 'Taxonomy/ISMCAT/TetragraphTaxonomyDenormalized.xml';
export const restrictedGroup = '<Tetragraphs xmlns="urn:us:gov:ic:taxonomy:catt:tetragraph" xmlns:ism="urn:us:gov:ic:ism">' +
  '<Tetragraph ism:ownerProducer="USA" ism:classification="S" ism:disseminationControls="FOUO" ism:releasableTo="USA">' +
  '<TetraToken ism:releasableTo="USA">TEST</TetraToken></Tetragraph></Tetragraphs>';

export function companionCases(rows) {
  const old = new Map();
  const obsolete = new Map();
  for (const row of rows) {
    const path = row.test.match(/document\('\.\.\/\.\.\/([^']+)'\)/)?.[1];
    if (!path) continue;
    const xml = readFileSync('.ciartifacts/' + path, 'utf8');
    if (row.context === '/') {
      const attr = path.endsWith('.xsd') ? 'version' : 'specVersion';
      const changed = xml.replace(/<(?:\w+:)?(?:schema|CVE)\b[^>]*>/, start =>
        start.replace(new RegExp('\\b' + attr + '="[^"]+"'), attr + '="0"'));
      if (changed === xml) throw new Error('Version not found in ' + path);
      old.set(path, changed);
    }
    if (row.test.includes('dvf:deprecated')) {
      const changed = xml.replace(/<\/(?:\w+:)?Enumeration>/, end =>
        '<Term xmlns="urn:us:gov:ic:cve" deprecated="2010-01-01"><Value>OLD</Value></Term>' + end);
      if (changed === xml) throw new Error('No enumeration in ' + path);
      obsolete.set(path, changed);
    }
  }
  return { old, obsolete };
}
