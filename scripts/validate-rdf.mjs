import { readFileSync } from 'node:fs';
import { Writer } from 'n3';
import { parseGraph, loadValidator } from './rdf-validator.mjs';

try {
  const [file, input] = process.argv.slice(2);
  if (!file || !input) throw new Error('Usage: npm run --silent validate:rdf -- IC-EDH/IC-EDH_XML.xsl instance.nt');
  const validate = loadValidator(file);
  const { report, evaluated } = await validate(parseGraph(readFileSync(input, 'utf8')));
  if (!evaluated.size) throw new Error('No applicable assertions');
  process.stderr.write(evaluated.size + ' distinct assertions evaluated\n');
  process.stdout.write(new Writer({ format: 'N-Triples' }).quadsToString([...report.dataset]));
  if (report.results.some(r => !r.severity.value.endsWith('#Warning'))) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
