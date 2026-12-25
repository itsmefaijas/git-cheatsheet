const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path'), { execSync, execFileSync } = require('child_process');
const G = require('../gitdata.js');
let hasGit = true; try { execFileSync('git', ['--version']); } catch (e) { hasGit = false; }

test('data shape', () => {
  for (const x of G.LIST) { assert.ok(x.cmds.length && x.explain && ['safe', 'careful', 'danger'].includes(x.level), x.task); for (const c of x.cmds) assert.match(c, /^(git |echo )/, c); }
  assert.ok(G.placeholders().includes('<branch>'));
  assert.equal(G.fill('git switch -c <branch>', { branch: 'feature/login' }), 'git switch -c feature/login');
  assert.equal(G.search('pushed safely')[0].cmds[0], 'git revert <commit>');
});

test('every git subcommand exists', { skip: !hasGit && 'git not installed' }, () => {
  const all = execFileSync('git', ['help', '-a']).toString();
  for (const x of G.LIST) for (const c of x.cmds) if (c.startsWith('git ')) {
    const sub = c.split(' ')[1]; assert.match(all, new RegExp('^\\s+' + sub + '\\b', 'm'), sub);
  }
});

test('recipes actually run in a scratch repository', { skip: !hasGit && 'git not installed' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gitcs-')), run = c => execSync(c, { cwd: dir, stdio: 'pipe', env: Object.assign({}, process.env, { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@e.x', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@e.x', GIT_CONFIG_GLOBAL: '/dev/null', GIT_EDITOR: 'true' }) }).toString();
  const vals = { file: 'a.txt', message: 'msg', branch: 'feature', 'new-name': 'b.txt', text: 'hello', n: '2' };
  const byTask = t => G.LIST.find(x => x.task === t).cmds.map(c => G.fill(c, vals));
  run('git init -q -b main'); fs.writeFileSync(path.join(dir, 'a.txt'), 'hello\n');
  for (const t of ['Stage files', 'Commit staged changes']) byTask(t).forEach(c => run(c.replace('git add -A', 'git add -A')));
  fs.appendFileSync(path.join(dir, 'a.txt'), 'two\n'); byTask('Stage tracked files and commit in one go').forEach(run);
  byTask('Undo the last commit, keep the changes').forEach(run);
  assert.match(run('git diff --staged'), /\+two/);
  run('git commit -q -m again');
  byTask('Create and switch to a new branch').forEach(run); assert.equal(run('git branch --show-current').trim(), 'feature');
  fs.writeFileSync(path.join(dir, 'c.txt'), 'c'); run('git add c.txt'); run('git commit -q -m c');
  run('git switch -q main'); byTask('Merge a branch into the current one').forEach(run);
  assert.ok(fs.existsSync(path.join(dir, 'c.txt')));
  byTask('Rename or move a file').forEach(run); run('git commit -q -m mv'); assert.ok(fs.existsSync(path.join(dir, 'b.txt')));
  const head = run('git rev-parse HEAD').trim(); vals.commit = head;
  byTask('Undo a pushed commit safely').forEach(c => run(c + ' --no-edit')); assert.ok(fs.existsSync(path.join(dir, 'a.txt')));
  byTask('Find when a line of code appeared or vanished').forEach(c => assert.ok(run(c).length > 0));
  fs.writeFileSync(path.join(dir, 'tmp.txt'), 'x'); assert.match(run('git clean -n'), /tmp.txt/);
  fs.writeFileSync(path.join(dir, 'd.txt'), '1'); run('git add d.txt'); run('git commit -q -m d1');
  fs.writeFileSync(path.join(dir, 'd.txt'), '2'); run('git commit -qam d2');
  byTask('Squash your last few commits').forEach(run); assert.equal(run('git log -1 --format=%s').trim(), 'msg');
  byTask('Tag a release').forEach(c => { if (!c.includes('push')) run(c); }); assert.match(run('git tag -l'), /v1.0.0/);
});
