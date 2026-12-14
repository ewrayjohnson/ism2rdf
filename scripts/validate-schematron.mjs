// Run a trusted, staged validator. Never execute an XPath expression from RDF.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import xml2js from 'xml2js';
import { checkKey, digest, eventIndex } from '../dist/schematron-validation.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const source = file => new URL('../.ciartifacts/' + file, import.meta.url);

async function validate(file, input) {
  if (!input || !/^[\w-]+\/[\w-]+\.xsl$/.test(file)) {
    throw new Error('Usage: npm run --silent validate:schematron -- IC-EDH/IC-EDH_XML.xsl input.xml');
  }
  const { families, vocabulary } = JSON.parse(read('out/schematron-coverage.json'));
  const family = families.find(f => f.validators.some(v => v.file === file));
  if (!family) throw new Error('No generated validator binding for ' + file);
  const validator = family.validators.find(v => v.file === file);
  const manifest = JSON.parse(read('.ciartifacts/source-manifest.json'));
  if (manifest.files?.['Schematron/' + file] !== validator.sha256) throw new Error('Unverified validator ' + file);
  for (const [path, hash] of Object.entries(manifest.files)) {
    if (digest(readFileSync(source(path))) !== hash) throw new Error('Source manifest mismatch: ' + path);
  }
  const constraints = family.constraints.filter(c => validator.constraints.includes(c.id));
  const byKey = eventIndex(constraints);
  const patterns = new Map(constraints.map(c => [c.pattern, c.patternUri]));
  if (!constraints.length || validator.patterns.some(id => !patterns.has(id))) throw new Error('Incomplete validator coverage');

  const before = digest(readFileSync(input));
  const stylesheet = fileURLToPath(source('Schematron/' + file));
  const svrl = execFileSync(process.execPath, [
    createRequire(import.meta.url).resolve('xslt3'), '-xsl:' + stylesheet, '-s:' + resolve(input),
  ], { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
  if (digest(readFileSync(input)) !== before) throw new Error('Input changed during validation');
  const parsed = await xml2js.parseStringPromise(svrl, { explicitChildren: true, preserveChildrenOrder: true });
  const events = parsed['svrl:schematron-output']?.$$;
  if (!events) throw new Error('Missing SVRL event stream');
  const active = new Set();
  const results = [];
  let pattern, context;
  let fired = 0;
  for (const node of events) {
    const name = node['#name'];
    const attrs = node.$ ?? {};
    if (name === 'svrl:active-pattern') {
      pattern = attrs.id;
      context = undefined;
      if (!patterns.has(pattern)) throw new Error('Unexpected pattern ' + pattern);
      active.add(pattern);
    } else if (name === 'svrl:fired-rule') {
      context = attrs.context;
      fired++;
    } else if (name === 'svrl:failed-assert' || name === 'svrl:successful-report') {
      const kind = name === 'svrl:failed-assert' ? 'Assert' : 'Report';
      const row = byKey.get(checkKey(pattern, context, attrs.test, kind));
      if (!row) throw new Error('Unmapped SVRL event for ' + pattern + ' at ' + attrs.location);
      const message = node['svrl:text']?.[0];
      results.push({
        '@type': kind === 'Assert' ? 'FailedAssert' : 'SuccessfulReport',
        constraint: { '@id': row.id }, pattern: { '@id': row.patternUri },
        severity: attrs.role || attrs.flag || row.severity,
        location: attrs.location, test: row.test, context: row.context,
        text: (message?._ ?? message ?? '').trim(),
      });
    }
  }
  if (validator.patterns.some(id => !active.has(id))) throw new Error('Incomplete SVRL pattern activation');
  const failed = results.some(event => event.severity.toLowerCase() !== 'warning');
  return {
    '@context': { '@vocab': vocabulary },
    '@type': [family.runClass, validator.id + '/Run'], validator: { '@id': validator.id },
    failedConstraint: results.map(event => event.constraint),
    validatorSha256: validator.sha256, inputSha256: before,
    activatedPattern: [...active].map(id => ({ '@id': patterns.get(id) })),
    firedRules: fired, outcome: failed ? 'failed' : 'no-errors', result: results,
  };
}

try {
  const report = await validate(...process.argv.slice(2));
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (report.outcome === 'failed') process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
