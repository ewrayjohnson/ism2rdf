import { readFileSync } from 'node:fs';
import { Writer } from 'n3';
import { project } from './rdf-document.mjs';

const graph = project(readFileSync(process.argv[2], 'utf8'));
process.stdout.write(new Writer({ format: 'N-Triples' }).quadsToString([...graph]));
