import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

// IC-EDH/Examples/IC-EDH in the public archive pinned by source-manifest.json.
for (const [file, sha256] of Object.entries({
  'external_edh.xml': 'ead54ef378baad3a5e939a678bbdff88b849154e621965e9189d8a1dec7cdf94',
  'internal_edh.xml': 'ac28137327eca095ab288ae703544fe8c733c0ae081c17c20868ce66d673ac62',
})) {
  test(file + ' passes the published EDH validator with applicable rules', () => {
    const report = JSON.parse(execFileSync(process.execPath, ['scripts/validate-schematron.mjs',
      'IC-EDH/IC-EDH_XML.xsl', 'test/fixtures/IC-EDH/' + file]));
    assert.equal(report.inputSha256, sha256);
    assert.equal(report.outcome, 'no-errors');
    assert.equal(report.firedRules, 19);
    assert.deepEqual(report.result, []);
    assert.deepEqual(report.failedConstraint, []);
  });
}
