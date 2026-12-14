import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Builder, parseStringPromise } from 'xml2js';
import { eventIndex, checkKey } from '../dist/schematron-validation.js';

test('every published diagnostic renders an unambiguous RDF constraint and severity', async t => {
  const { families } = JSON.parse(readFileSync('out/schematron-coverage.json'));
  const constraints = families.flatMap(f => f.constraints.filter(c => !c.template));
  const events = [];
  // Exercise the literal result attributes independently of whether a given
  // XML fixture can reach the failure branch. Never alter staged validators.
  for (const family of families) {
    const file = '.ciartifacts/Schematron/' + family.source.replace('.sch', '.xsl');
    const sheet = await parseStringPromise(readFileSync(file), { explicitChildren: true, preserveChildrenOrder: true });
    const templates = sheet['xsl:stylesheet']['xsl:template'];
    const output = templates.find(t => t['svrl:schematron-output'])['svrl:schematron-output'][0].$$;
    const patterns = new Map();
    for (const [i, node] of output.entries()) {
      if (node['#name'] !== 'svrl:active-pattern') continue;
      patterns.set(output[i + 1].$.mode, node['xsl:attribute'].find(a => a.$.name === 'id')._);
    }
    for (const template of templates.filter(t => t['svrl:fired-rule'])) {
      const context = template['svrl:fired-rule'][0].$.context;
      for (const choose of template['xsl:choose'] ?? []) {
        const failure = choose['xsl:otherwise'][0]['svrl:failed-assert'][0];
        const attributes = Object.fromEntries(failure['xsl:attribute'].map(a => [a.$.name, a._]));
        const severity = attributes.role || attributes.flag || 'error';
        events.push({ $: { pattern: patterns.get(template.$.mode), context, test: failure.$.test, severity } });
      }
    }
  }
  assert.equal(events.length, 474);
  const dir = mkdtempSync(join(tmpdir(), 'schematron-events-'));
  const file = join(dir, 'attributes.xsl');
  t.after(() => { unlinkSync(file); rmdirSync(dir); });
  writeFileSync(file, new Builder().buildObject({
    'xsl:stylesheet': {
      $: { 'xmlns:xsl': 'http://www.w3.org/1999/XSL/Transform', version: '2.0' },
      'xsl:template': { $: { match: '/' }, events: { event: events } },
    },
  }));
  const result = execFileSync(process.execPath, [createRequire(import.meta.url).resolve('xslt3'),
    '-xsl:' + file, '-s:test/fixtures/schematron-cases.xml'], { maxBuffer: 8 * 1024 * 1024 });
  const index = eventIndex(constraints);
  const ids = [];
  for (const { $: { pattern, context, test, severity } } of (await parseStringPromise(result)).events.event) {
    const row = index.get(checkKey(pattern, context, test, 'Assert'));
    assert.ok(row, pattern + ' ' + context + ' ' + test);
    assert.equal(row.severity, severity, row.id);
    ids.push(row.id);
  }
  assert.deepEqual(ids.sort(), constraints.map(c => c.id).sort());
});
