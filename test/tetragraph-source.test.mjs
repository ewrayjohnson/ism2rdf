import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseStringPromise } from 'xml2js';

const root = new URL('../.ciartifacts/', import.meta.url);
const read = file => readFile(new URL(file, root));

test('published source files match the EDH package inventory byte for byte', async () => {
  const manifest = JSON.parse(await read('source-manifest.json'));
  assert.equal(manifest.archiveSHA256, 'fdbde1ab91e06acc2c00522e02529ec201ce0733544b3816b3c9fec56490f141');
  assert.equal(Object.keys(manifest.files).length, 771);
  for (const [name, digest] of Object.entries(manifest.files)) {
    assert.equal(createHash('sha256').update(await read(name)).digest('hex'), digest, name);
  }
});

test('the primary ISMCAT taxonomy distinguishes country, organization, suppression and description', async () => {
  const { file } = JSON.parse(await read('config/membership-map.json'));
  assert.equal(file, 'Taxonomy/ISMCAT/TetragraphTaxonomy.xml');
  const { Tetragraphs } = await parseStringPromise(await read(file));
  assert.equal(Tetragraphs.$['tetra:TESVersion'], '202211');
  const groups = Tetragraphs.Tetragraph;
  assert.equal(groups.length, 61);
  assert.equal(new Set(groups.map(group => group.TetraToken[0]._)).size, 61);
  const memberships = groups.map(group => group.Membership[0]);
  const values = key => memberships.flatMap(m => m[key] ?? []);
  assert.equal(values('Country').length, 737);
  assert.deepEqual(values('Organization').sort(), ['MNTF', 'NATO']);
  assert.equal(values('MembershipSupressed').length, 33);
  assert.equal(values('Description').length, 3);
  assert.ok(values('Description').every(d => d._.trim()));
  assert.equal(new Set(memberships.map(m => m.$.dateLastVerified)).size, 3);
});
