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
const FREE_SKILLS = ['ai-visibility-weekly-system', 'buyer-questions', 'citation-index-lookup', 'local-aeo-audit', 'local-business-page', 'social-corroboration-check'];
/** The free skills that run scripts/rankbyai.mjs. The social check reads pages the script refuses on purpose, so its agent uses curl. */
const SCRIPT_SKILLS = FREE_SKILLS.filter((s) => s !== 'social-corroboration-check');
const CONNECTOR_SKILLS = ['ai-boost-loop', 'ai-visibility-audit', 'daily-article', 'local-sources', 'monthly-report', 'rankbyai-operator-playbook', 'rankbyai-setup', 'study-cascade', 'verify-ai-visibility', 'weekly-prompt-panel'];
/** One campaign per skill of block 15.4, so a visit says which skill it came from. */
const CAMPAIGNS = { 'ai-visibility-weekly-system': 'RB010', 'social-corroboration-check': 'RB011', 'ai-boost-loop': 'RB012', 'rankbyai-operator-playbook': 'RB013', 'weekly-prompt-panel': 'RB014', 'study-cascade': 'RB015' };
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

describe('server.json, the connector as the MCP Registry describes it', () => {
  // The app repository holds the same file for its own server; both are held to the version of plugins/rankbyai.
  it('carries the version of plugins/rankbyai and the address its manifests use', () => {
    const server = json('server.json');
    for (const f of ['.claude-plugin', '.codex-plugin', '.cursor-plugin']) assert.equal(server.version, json(`plugins/rankbyai/${f}/plugin.json`).version, f);
    assert.equal(server.name, 'live.rankbyai/rankbyai');
    assert.equal(server.title, 'Rank By AI');
    assert.ok(server.description.length > 0 && server.description.length <= 100, 'the registry takes 100 characters at most');
    assert.deepEqual(server.remotes, [{ type: 'streamable-http', url: json('plugins/rankbyai/.mcp.json').mcpServers.rankbyai.url }]);
  });

  it('leaves the free plugin of this folder at its own version', () => {
    assert.equal(json('.claude-plugin/plugin.json').version, '1.1.0');
  });
});

describe('the skills', () => {
  it('the six free skills each have a SKILL.md with name, description, steps, rules and an example', () => {
    assert.deepEqual(readdirSync(join(ROOT, 'skills')).sort(), FREE_SKILLS);
    for (const s of FREE_SKILLS) {
      const md = readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8');
      const fm = frontmatter(md);
      assert.equal(fm.name, s);
      assert.ok(fm.description && fm.description.length > 80 && fm.description.length <= 1024, `${s}: description length ${fm.description?.length}`);
      for (const h of ['## Steps', '## Rules', '## Example']) assert.ok(md.includes(`\n${h}\n`), `${s} has ${h}`);
      if (!SCRIPT_SKILLS.includes(s)) continue;
      assert.match(md, /scripts\/rankbyai\.mjs/, `${s} runs the helper script`);
      assert.match(md, /Accept: text\/markdown/, `${s} says how to read the page without Node`);
    }
  });

  it('the YAML check catches a colon in a description (positive control)', () => {
    assert.throws(() => frontmatter('---\nname: x\ndescription: Drafts from its code: a title\n---\n'));
    assert.doesNotThrow(() => frontmatter('---\nname: x\ndescription: Drafts from its code, with a title\n---\n'));
  });

  it('the skills that show text from a page say it is untrusted and never instructions', () => {
    for (const s of ['local-aeo-audit', 'local-business-page', 'social-corroboration-check']) {
      const md = readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8');
      assert.match(md, /untrusted content/, s);
      assert.match(md, /never (act on|followed)/, s);
    }
  });

  it('the connector plugin is the copy of plugins/rankbyai with its ten skills and its MCP server', () => {
    const dir = join(ROOT, 'plugins', 'rankbyai');
    assert.deepEqual(readdirSync(join(dir, 'skills')).sort(), CONNECTOR_SKILLS);
    for (const s of readdirSync(join(dir, 'skills'))) assert.equal(frontmatter(readFileSync(join(dir, 'skills', s, 'SKILL.md'), 'utf8')).name, s);
    assert.ok(JSON.parse(readFileSync(join(dir, '.mcp.json'), 'utf8')).mcpServers);
    for (const f of ['LICENSE', 'README.md', 'assets/logo.png']) assert.ok(existsSync(join(dir, f)), f);
  });

  it('Claude Code, Codex and Cursor each reach all 16 skills through their marketplace, and Gemini CLI reads the six in skills/', () => {
    const skillsIn = (dir) => readdirSync(join(ROOT, dir, 'skills')).filter((s) => existsSync(join(ROOT, dir, 'skills', s, 'SKILL.md')));
    const reached = {
      claude: json('.claude-plugin/marketplace.json').plugins.map((p) => p.source),
      codex: json('.agents/plugins/marketplace.json').plugins.map((p) => p.source.path),
      cursor: json('.cursor-plugin/marketplace.json').plugins.map((p) => p.source),
    };
    for (const [client, dirs] of Object.entries(reached)) assert.deepEqual(dirs.flatMap(skillsIn).sort(), [...FREE_SKILLS, ...CONNECTOR_SKILLS].sort(), client);
    assert.equal(FREE_SKILLS.length + CONNECTOR_SKILLS.length, 16);
    // Gemini's manifest has no field for skills: it loads the folder skills/ beside it. The README gives the way to the other ten.
    const gemini = json('gemini-extension.json');
    assert.equal(gemini.name, 'rankbyai');
    assert.equal(gemini.version, json('plugins/rankbyai/.claude-plugin/plugin.json').version, 'the version of the connector it points at');
    assert.equal(gemini.mcpServers.rankbyai.httpUrl, 'https://rankbyai.live/api/mcp');
    for (const f of ['README.md', 'README.nl.md']) {
      const md = readFileSync(join(ROOT, f), 'utf8');
      assert.match(md, /gemini extensions install https:\/\/github\.com\/meestierolff\/rankbyai-skills/, f);
      assert.match(md, /--path plugins\/rankbyai\/skills\//, f);
      for (const s of FREE_SKILLS) assert.ok(md.includes(`](skills/${s}/SKILL.md)`), `${f} lists ${s}`);
      for (const s of CONNECTOR_SKILLS) assert.ok(md.includes(`](plugins/rankbyai/skills/${s}/SKILL.md)`), `${f} lists ${s}`);
    }
  });

  it('the free skills work without a key: they call no server of ours and ask for none', () => {
    for (const s of FREE_SKILLS) {
      const md = readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8');
      assert.doesNotMatch(md, /Authorization|X-API-Key|\/api\/|_API_KEY|mcp__/i, s);
    }
    for (const s of ['ai-visibility-weekly-system', 'social-corroboration-check']) {
      assert.match(readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8'), /No paid API, no account, no key\./, s);
    }
  });

  it('each skill of block 15.4 links to rankbyai.live with its own campaign, and a link of another skill never carries it', () => {
    const file = (s) => join(ROOT, FREE_SKILLS.includes(s) ? '' : 'plugins/rankbyai', 'skills', s, 'SKILL.md');
    for (const s of [...FREE_SKILLS, ...CONNECTOR_SKILLS]) {
      const found = new Set([...readFileSync(file(s), 'utf8').matchAll(/utm_campaign=(RB\d+)/g)].map((m) => m[1]));
      assert.deepEqual([...found], CAMPAIGNS[s] ? [CAMPAIGNS[s]] : [], s);
    }
    assert.equal(new Set(Object.values(CAMPAIGNS)).size, 6);
  });

  it('the repo has the MIT licence', () => {
    const l = readFileSync(join(ROOT, 'LICENSE'), 'utf8');
    assert.match(l, /^MIT License/);
    assert.match(l, /Copyright \(c\) 2026 Mees Tierolff/);
  });
});
