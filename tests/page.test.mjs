/**
 * local-business-page writes drafts into a folder and nothing else. This runs the skill, through the command line
 * entry, inside a real git repository that has a remote (a bare repository in a temp folder), and shows that the
 * branch, the commits, the remote and the site's own files are the same afterwards. No network: fetch is stubbed.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { run } from '../scripts/rankbyai.mjs';
import { BASE, NOW, fixture, withStubbedGlobalFetch } from './helpers.mjs';

const temps = [];
after(() => {
  for (const d of temps) rmSync(d, { recursive: true, force: true });
});

/** git with an identity of its own and no signing, so the test does not depend on the machine's settings. */
const git = (cwd, ...args) =>
  execFileSync('git', ['-c', 'user.name=Test', '-c', `user.email=${['test', 'example.invalid'].join(String.fromCharCode(64))}`, '-c', 'commit.gpgsign=false', '-c', 'init.defaultBranch=main', ...args], {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();

/** A site repository with one commit, and a bare clone of it set as `origin`. */
function siteRepo() {
  const root = mkdtempSync(join(tmpdir(), 'rankbyai-page-'));
  temps.push(root);
  const site = join(root, 'site');
  mkdirSync(site);
  writeFileSync(join(site, 'index.html'), fixture('site-code/index.html'));
  git(site, 'init', '-q');
  git(site, 'add', '-A');
  git(site, 'commit', '-q', '-m', 'The site');
  git(root, 'clone', '-q', '--bare', site, 'origin.git');
  git(site, 'remote', 'add', 'origin', join(root, 'origin.git'));
  git(site, 'fetch', '-q', 'origin');
  return { site, origin: join(root, 'origin.git') };
}

/** Everything about the repository that a publish, a commit, a branch or a push would change. */
function state({ site, origin }) {
  return {
    head: git(site, 'rev-parse', 'HEAD'),
    branch: git(site, 'rev-parse', '--abbrev-ref', 'HEAD'),
    branches: git(site, 'branch', '--list', '--all', '--format=%(refname) %(objectname)'),
    commits: git(site, 'rev-list', '--all', '--count'),
    remote: git(origin, 'for-each-ref', '--format=%(refname) %(objectname)'),
    stash: git(site, 'stash', 'list'),
    index: readFileSync(join(site, 'index.html'), 'utf8'),
  };
}

const args = (site, more = []) => ['page', '--dir', site, '--trade', 'aannemer', '--place', 'Almere', '--qlang', 'nl', '--services', 'Uitbouw;Dakkapel', '--lang', 'nl', '--audience', 'owner', ...more];

describe('local-business-page publishes nothing', () => {
  it('writes the drafts into page-drafts/ and changes no branch, commit, remote or file of the site', async () => {
    const repo = siteRepo();
    const before = state(repo);
    const { result, calls } = await withStubbedGlobalFetch(undefined, () => run(args(repo.site), { now: NOW }));
    assert.equal(result.code, 0);
    assert.deepEqual(state(repo), before);
    assert.equal(git(repo.site, 'status', '--porcelain', '--untracked-files=all'), [
      '?? page-drafts/00-read-me.md',
      '?? page-drafts/01-home-heading.md',
      '?? page-drafts/02a-service-uitbouw.md',
      '?? page-drafts/02b-service-dakkapel.md',
      '?? page-drafts/03-faq.md',
    ].join('\n'));
    assert.deepEqual(calls, [{ url: `${BASE}/ai-prompt-generator?trade=aannemer&place=Almere&lang=nl`, method: 'GET' }]);
    assert.match(result.out, /Er is niets gepubliceerd, gecommit of gepusht/);
  });

  it('a dry run writes nothing at all', async () => {
    const repo = siteRepo();
    const before = state(repo);
    const { result, calls } = await withStubbedGlobalFetch(undefined, () => run(args(repo.site, ['--dry-run']), { now: NOW }));
    assert.equal(result.code, 0);
    assert.deepEqual(state(repo), before);
    assert.equal(git(repo.site, 'status', '--porcelain', '--untracked-files=all'), '');
    assert.equal(existsSync(join(repo.site, 'page-drafts')), false);
    assert.equal(calls.length, 1);
  });

  it('refuses a drafts folder that already holds files, and leaves them as they were', async () => {
    const repo = siteRepo();
    const mine = join(repo.site, 'page-drafts');
    mkdirSync(mine);
    writeFileSync(join(mine, 'notes.md'), 'my own notes');
    await assert.rejects(withStubbedGlobalFetch(undefined, () => run(args(repo.site), { now: NOW })));
    assert.deepEqual(readdirSync(mine), ['notes.md']);
    assert.equal(readFileSync(join(mine, 'notes.md'), 'utf8'), 'my own notes');
  });

  it('the check would notice a change: a commit on a new branch shows up', () => {
    const repo = siteRepo();
    const before = state(repo);
    git(repo.site, 'switch', '-q', '-c', 'ai-page-drafts');
    writeFileSync(join(repo.site, 'x.md'), 'x');
    git(repo.site, 'add', 'x.md');
    git(repo.site, 'commit', '-q', '-m', 'x');
    assert.notDeepEqual(state(repo), before);
  });
});
