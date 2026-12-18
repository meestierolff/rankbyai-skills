/**
 * The install files: the Claude Code marketplace and plugin, the Codex marketplace and plugin, and the Cursor
 * marketplace and plugin. Each must parse, name the same plugins, and point at folders that exist.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { ROOT } from './helpers.mjs';
import { repoFiles } from './textrules.mjs';

const json = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
const FREE_SKILLS = ['buyer-questions', 'citation-index-lookup', 'local-aeo-audit', 'local-business-page'];
const KEBAB = /^[a-z0-9]+(?:[-.][a-z0-9]+)*$/;

/** The folder a relative source points at, checked to stay inside the repo. */
function sourceDir(rel) {
  assert.match(rel, /^\.\//, `${rel} starts with ./`);
  assert.doesNotMatch(rel, /\.\./, `${rel} stays inside the repo`);
  const dir = join(ROOT, rel);
  assert.ok(isDir(dir), `${rel} exists`);
  return dir;
}

/** Frontmatter of a SKILL.md: the name and description lines, each a plain one-line YAML value. */
function frontmatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, 'has frontmatter');
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z-]+): (.*)$/);
    assert.ok(kv, `a key: value line: ${line}`);
    const v = kv[2];
    if (/^["']/.test(v)) continue;
    // A plain YAML scalar may not hold ": " or " #", nor start with a character YAML reads as syntax.
    assert.doesNotMatch(v, /: | #/, `${kv[1]} is valid YAML without quotes`);
    assert.doesNotMatch(v, /^[-?:,[\]{}#&*!|>%@`]/, `${kv[1]} starts as plain text`);
  }
  const get = (k) => m[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1]?.trim();
  return { name: get('name'), description: get('description') };
}

describe('the manifests', () => {
  it('every JSON file in the repo parses', () => {
    const files = repoFiles().filter((f) => f.endsWith('.json'));
    assert.ok(files.length >= 10);
    for (const f of files) assert.doesNotThrow(() => json(f), f);
  });

  it('Claude Code: the marketplace “rankbyai” lists rankbyai-skills (this folder) and rankbyai (the connector)', () => {
    const m = json('.claude-plugin/marketplace.json');
    assert.equal(m.name, 'rankbyai');
    assert.ok(m.owner?.name);
    assert.deepEqual(m.plugins.map((p) => p.name), ['rankbyai-skills', 'rankbyai']);
    for (const p of m.plugins) {
      const dir = sourceDir(p.source);
      assert.equal(JSON.parse(readFileSync(join(dir, '.claude-plugin', 'plugin.json'), 'utf8')).name, p.name);
      assert.ok(p.description);
    }
  });

  it('Codex: .agents/plugins/marketplace.json uses local sources that hold a .codex-plugin/plugin.json of the same name', () => {
    const m = json('.agents/plugins/marketplace.json');
    assert.equal(m.name, 'rankbyai');
    assert.ok(m.interface?.displayName);
    assert.deepEqual(m.plugins.map((p) => p.name), ['rankbyai-skills', 'rankbyai']);
    for (const p of m.plugins) {
      assert.equal(p.source.source, 'local');
      const dir = sourceDir(p.source.path);
      assert.equal(JSON.parse(readFileSync(join(dir, '.codex-plugin', 'plugin.json'), 'utf8')).name, p.name);
      assert.equal(p.policy.installation, 'AVAILABLE');
      assert.ok(['ON_INSTALL', 'ON_USE'].includes(p.policy.authentication));
      assert.ok(p.category);
    }
    const root = json('.codex-plugin/plugin.json');
    assert.equal(root.skills, './skills/');
    assert.equal(root.mcpServers, undefined, 'the free skills start no MCP server');
  });

  it('Cursor: .cursor-plugin/marketplace.json lists plugins whose .cursor-plugin/plugin.json carries the same kebab-case name', () => {
    const m = json('.cursor-plugin/marketplace.json');
    assert.match(m.name, KEBAB);
    assert.ok(m.owner?.name);
    for (const p of m.plugins) {
      assert.match(p.name, KEBAB);
      const dir = sourceDir(p.source);
      assert.equal(JSON.parse(readFileSync(join(dir, '.cursor-plugin', 'plugin.json'), 'utf8')).name, p.name);
    }
    assert.ok(existsSync(join(ROOT, json('.cursor-plugin/plugin.json').logo)));
  });

  it('the three manifests of this folder agree on name, version and repository, and none points at the old repo', () => {
    const all = ['.claude-plugin/plugin.json', '.codex-plugin/plugin.json', '.cursor-plugin/plugin.json'].map(json);
    for (const p of all) {
      assert.equal(p.name, 'rankbyai-skills');
      assert.equal(p.version, all[0].version);
      assert.equal(p.repository, 'https://github.com/meestierolff/rankbyai-skills');
      assert.equal(p.license, 'MIT');
    }
    assert.equal(json('package.json').version, all[0].version);
  });

  it('the free plugin needs no account: no .mcp.json at the root, no server in its manifests', () => {
    assert.equal(existsSync(join(ROOT, '.mcp.json')), false);
    assert.equal(existsSync(join(ROOT, 'mcp.json')), false);
    for (const f of ['.claude-plugin/plugin.json', '.codex-plugin/plugin.json', '.cursor-plugin/plugin.json']) assert.equal(json(f).mcpServers, undefined, f);
  });
});

describe('the skills', () => {
  it('the four free skills each have a SKILL.md with name, description, steps, rules and an example', () => {
    assert.deepEqual(readdirSync(join(ROOT, 'skills')).sort(), FREE_SKILLS);
    for (const s of FREE_SKILLS) {
      const md = readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8');
      const fm = frontmatter(md);
      assert.equal(fm.name, s);
      assert.ok(fm.description && fm.description.length > 80 && fm.description.length <= 1024, `${s}: description length ${fm.description?.length}`);
      for (const h of ['## Steps', '## Rules', '## Example']) assert.ok(md.includes(`\n${h}\n`), `${s} has ${h}`);
      assert.match(md, /scripts\/rankbyai\.mjs/, `${s} runs the helper script`);
      assert.match(md, /Accept: text\/markdown/, `${s} says how to read the page without Node`);
    }
  });

  it('the YAML check catches a colon in a description (positive control)', () => {
    assert.throws(() => frontmatter('---\nname: x\ndescription: Drafts from its code: a title\n---\n'));
    assert.doesNotThrow(() => frontmatter('---\nname: x\ndescription: Drafts from its code, with a title\n---\n'));
  });

  it('the skills that show text from a page say it is untrusted and never instructions', () => {
    for (const s of ['local-aeo-audit', 'local-business-page']) {
      const md = readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8');
      assert.match(md, /untrusted content/, s);
      assert.match(md, /never (act on|followed)/, s);
    }
  });

  it('the connector plugin is the copy of plugins/rankbyai with its five skills and its MCP server', () => {
    const dir = join(ROOT, 'plugins', 'rankbyai');
    assert.deepEqual(readdirSync(join(dir, 'skills')).sort(), ['ai-visibility-audit', 'daily-article', 'local-sources', 'monthly-report', 'rankbyai-setup']);
    for (const s of readdirSync(join(dir, 'skills'))) assert.equal(frontmatter(readFileSync(join(dir, 'skills', s, 'SKILL.md'), 'utf8')).name, s);
    assert.ok(JSON.parse(readFileSync(join(dir, '.mcp.json'), 'utf8')).mcpServers);
    for (const f of ['LICENSE', 'README.md', 'assets/logo.png']) assert.ok(existsSync(join(dir, f)), f);
  });

  it('the logo on a full plate (for marketplaces that ask for a square logo with no transparent corners) is square and opaque', () => {
    for (const [file, size] of [['assets/logo-plate-512.png', 512], ['assets/logo-plate-1024.png', 1024]]) {
      const png = readFileSync(join(ROOT, file));
      assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG', file);
      assert.equal(png.readUInt32BE(16), size, `${file} width`);
      assert.equal(png.readUInt32BE(20), size, `${file} height`);
      assert.equal(png[25], 2, `${file} is RGB with no alpha channel`);
    }
    const svg = readFileSync(join(ROOT, 'assets/logo-plate.svg'), 'utf8');
    assert.match(svg, /<rect width="256" height="256" fill="#000"\/>/);
    assert.doesNotMatch(svg, /rx=/);
  });

  it('the repo has the MIT licence', () => {
    const l = readFileSync(join(ROOT, 'LICENSE'), 'utf8');
    assert.match(l, /^MIT License/);
    assert.match(l, /Copyright \(c\) 2026 Mees Tierolff/);
  });
});
