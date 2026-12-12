/** The sample outputs in examples/ are what the skills print today: `npm run examples` writes them again. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';
import { ROOT } from './helpers.mjs';
import { makeExamples } from './make-examples.mjs';

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesUnder(join(dir, e.name)) : [join(dir, e.name)]));
}

describe('examples/', () => {
  it('holds exactly the current output of every example run', async () => {
    const { files } = await makeExamples();
    const dir = join(ROOT, 'examples');
    const onDisk = filesUnder(dir).map((f) => relative(dir, f).split('\\').join('/')).sort();
    assert.deepEqual(onDisk, Object.keys(files).sort());
    for (const [name, text] of Object.entries(files)) assert.equal(readFileSync(join(dir, name), 'utf8'), text, name);
  });

  it('has the two examples the spec names: the audit of aannemer in Almere and the lookup of dakdekker in Utrecht', () => {
    assert.match(readFileSync(join(ROOT, 'examples', 'local-aeo-audit.en.md'), 'utf8'), /aannemer in Almere/);
    assert.match(readFileSync(join(ROOT, 'examples', 'citation-index-lookup.en.md'), 'utf8'), /dakdekker in Utrecht \(NL\)/);
  });
});
