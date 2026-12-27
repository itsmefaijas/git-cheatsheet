/* Git commands by task. Browser: window.GitData. Node: require('./gitdata.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GitData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // level: safe | careful (changes history or local files) | danger (can lose work)
  var E = [
    ['Setup', 'Set your name and email (once per computer)', ['git config --global user.name "<name>"', 'git config --global user.email "<email>"'], 'Used as the author on every commit.', 'safe'],
    ['Setup', 'Use main as the default branch name', ['git config --global init.defaultBranch main'], 'New repositories start on main.', 'safe'],
    ['Setup', 'Start a new repository', ['git init'], 'Creates a .git folder in the current folder.', 'safe'],
    ['Setup', 'Copy a repository from GitHub', ['git clone <url>'], 'Downloads the whole history into a new folder.', 'safe'],
    ['Setup', 'Show your settings', ['git config --list --show-origin'], 'Lists every setting and the file it comes from.', 'safe'],
    ['Daily', 'See what changed', ['git status', 'git diff'], 'status lists files; diff shows unstaged line changes.', 'safe'],
    ['Daily', 'See staged changes', ['git diff --staged'], 'What will go into the next commit.', 'safe'],
    ['Daily', 'Stage files', ['git add <file>', 'git add -A'], 'Pick files for the next commit; -A stages everything, including deletions.', 'safe'],
    ['Daily', 'Commit staged changes', ['git commit -m "<message>"'], 'Saves a snapshot with a message.', 'safe'],
    ['Daily', 'Stage tracked files and commit in one go', ['git commit -am "<message>"'], 'Skips git add for files Git already tracks (not new files).', 'safe'],
    ['Daily', 'Get the latest from GitHub', ['git pull'], 'Fetches and merges the remote branch into yours.', 'safe'],
    ['Daily', 'Send your commits to GitHub', ['git push'], 'Uploads your branch.', 'safe'],
    ['Daily', 'Push a new branch the first time', ['git push -u origin <branch>'], '-u remembers the remote so later you can just git push.', 'safe'],
    ['Branches', 'List branches', ['git branch -a'], 'Local and remote branches; * marks the current one.', 'safe'],
    ['Branches', 'Create and switch to a new branch', ['git switch -c <branch>'], 'Same as the older git checkout -b.', 'safe'],
    ['Branches', 'Switch to a branch', ['git switch <branch>'], 'Changes your files to that branch.', 'safe'],
    ['Branches', 'Rename the current branch', ['git branch -m <new-name>'], 'Renames locally; push the new name and delete the old one on GitHub if needed.', 'careful'],
    ['Branches', 'Delete a merged branch', ['git branch -d <branch>'], 'Refuses if the branch has unmerged work (-D forces it).', 'careful'],
    ['Branches', 'Delete a branch on GitHub', ['git push origin --delete <branch>'], 'Removes the remote branch.', 'careful'],
    ['Branches', 'Merge a branch into the current one', ['git merge <branch>'], 'Creates a merge commit if histories split.', 'safe'],
    ['Branches', 'Rebase your branch on the latest main', ['git fetch origin', 'git rebase origin/main'], 'Replays your commits on top of main for a straight history. Do not rebase commits others already pulled.', 'careful'],
    ['History', 'Show history, one line per commit', ['git log --oneline --graph --decorate --all'], 'A compact picture of all branches.', 'safe'],
    ['History', 'Who changed each line', ['git blame <file>'], 'Shows commit and author per line.', 'safe'],
    ['History', 'Search commit messages', ['git log --grep="<text>"'], 'Finds commits whose message contains the text.', 'safe'],
    ['History', 'Find when a line of code appeared or vanished', ['git log -S "<text>" --oneline'], 'The "pickaxe" search over changes.', 'safe'],
    ['History', 'Show one commit', ['git show <commit>'], 'Message and full diff of a commit.', 'safe'],
    ['Undo', 'Unstage a file (keep the changes)', ['git restore --staged <file>'], 'Moves the file back out of the next commit.', 'safe'],
    ['Undo', 'Discard changes in a file', ['git restore <file>'], 'Puts the file back to the last commit. The edits are gone.', 'danger'],
    ['Undo', 'Fix the last commit message', ['git commit --amend -m "<message>"'], 'Rewrites the last commit; only if you have not pushed it.', 'careful'],
    ['Undo', 'Add a forgotten file to the last commit', ['git add <file>', 'git commit --amend --no-edit'], 'Rewrites the last commit; only if you have not pushed it.', 'careful'],
    ['Undo', 'Undo the last commit, keep the changes', ['git reset --soft HEAD~1'], 'The commit is gone, its changes stay staged.', 'careful'],
    ['Undo', 'Undo a pushed commit safely', ['git revert <commit>'], 'Adds a new commit that reverses it; history stays intact.', 'safe'],
    ['Undo', 'Throw away all local changes and commits', ['git fetch origin', 'git reset --hard origin/main'], 'Makes your branch exactly like GitHub. Local work is lost.', 'danger'],
    ['Undo', 'Remove untracked files (preview first)', ['git clean -n', 'git clean -fd'], '-n shows what would go; -fd deletes untracked files and folders.', 'danger'],
    ['Undo', 'Recover a "lost" commit', ['git reflog', 'git switch -c rescue <commit>'], 'reflog lists where HEAD has been, even after reset; make a branch from the old commit.', 'safe'],
    ['Stash', 'Put changes aside for later', ['git stash push -m "<message>"'], 'Cleans your working folder and saves the changes.', 'safe'],
    ['Stash', 'List and bring back stashed changes', ['git stash list', 'git stash pop'], 'pop re-applies the newest stash and removes it.', 'safe'],
    ['Remotes', 'Show remotes', ['git remote -v'], 'Where git push and pull go.', 'safe'],
    ['Remotes', 'Connect a local repo to GitHub', ['git remote add origin <url>', 'git push -u origin main'], 'Links the folder to an empty GitHub repository.', 'safe'],
    ['Remotes', 'Change the remote URL', ['git remote set-url origin <url>'], 'For example after renaming the repository.', 'safe'],
    ['Remotes', 'Update a fork from the original', ['git remote add upstream <url>', 'git fetch upstream', 'git merge upstream/main'], 'Brings the original project\'s changes into your fork.', 'safe'],
    ['Tags', 'Tag a release', ['git tag -a v1.0.0 -m "<message>"', 'git push origin v1.0.0'], 'Annotated tag with a message; push tags separately.', 'safe'],
    ['Tags', 'List tags', ['git tag -l'], 'All tags in the repository.', 'safe'],
    ['Files', 'Stop tracking a file but keep it on disk', ['git rm --cached <file>'], 'Then add it to .gitignore.', 'careful'],
    ['Files', 'Rename or move a file', ['git mv <file> <new-name>'], 'Git records it as a rename.', 'safe'],
    ['Files', 'Ignore files', ['echo "node_modules/" >> .gitignore'], 'Patterns in .gitignore are not added.', 'safe'],
    ['Advanced', 'Copy one commit onto this branch', ['git cherry-pick <commit>'], 'Applies that commit\'s change here as a new commit.', 'careful'],
    ['Advanced', 'Find the commit that broke something', ['git bisect start', 'git bisect bad', 'git bisect good <commit>'], 'Git checks out commits halfway between; mark each good or bad until it finds the culprit. End with git bisect reset.', 'safe'],
    ['Advanced', 'Work on two branches at once', ['git worktree add ../<folder> <branch>'], 'A second folder linked to the same repository.', 'safe'],
    ['Fix a mistake', 'Committed to the wrong branch (main instead of a new one)', ['git branch <branch>', 'git reset --hard HEAD~1', 'git switch <branch>'], 'Makes a branch that keeps the commit, moves main back one, then switches to the new branch. Only before pushing main.', 'careful'],
    ['Fix a mistake', 'Undo git add . before committing', ['git restore --staged .'], 'Unstages everything; your edits stay in the files.', 'safe'],
    ['Fix a mistake', 'Stop a merge that went wrong', ['git merge --abort'], 'Goes back to how things were before git merge.', 'safe'],
    ['Fix a mistake', 'Stop a rebase that went wrong', ['git rebase --abort'], 'Goes back to how things were before git rebase.', 'safe'],
    ['Fix a mistake', 'Resolve a merge conflict', ['git status', 'git add <file>', 'git commit --no-edit'], 'Open each file marked "both modified", keep the right lines between <<<<<<< and >>>>>>>, then stage and commit.', 'safe'],
    ['Fix a mistake', 'Pull says the branches have diverged', ['git pull --rebase'], 'Puts your local commits on top of what is on GitHub instead of making a merge commit.', 'careful'],
    ['Fix a mistake', 'Push was rejected after you rewrote history', ['git push --force-with-lease'], 'Overwrites your own remote branch, but refuses if someone else pushed meanwhile. Never on shared main.', 'careful'],
    ['Fix a mistake', 'Bring back a deleted file', ['git restore --source=HEAD~1 <file>'], 'Takes the file from the commit before; change HEAD~1 to any commit.', 'safe'],
    ['Fix a mistake', 'Bring back a deleted branch', ['git reflog', 'git branch <branch> <commit>'], 'Find the last commit of the branch in reflog and make a branch there again.', 'safe'],
    ['Fix a mistake', 'Committed a password or key', ['git rm --cached <file>', 'echo "<file>" >> .gitignore', 'git commit --amend --no-edit'], 'Removes it from the last commit. If it was pushed, change the password or key now: it is already public.', 'careful'],
    ['Fix a mistake', 'Undo a merge commit that was pushed', ['git revert -m 1 <commit>'], '-m 1 keeps the main line and reverses what the merge brought in.', 'safe'],
    ['Advanced', 'Squash your last few commits', ['git reset --soft HEAD~<n>', 'git commit -m "<message>"'], 'Combines the last n commits into one. Only before pushing.', 'careful']
  ];
  var LIST = E.map(function (e, i) { return { id: i, cat: e[0], task: e[1], cmds: e[2], explain: e[3], level: e[4] }; });
  function placeholders(list) { var s = []; (list || LIST).forEach(function (x) { x.cmds.forEach(function (c) { (c.match(/<[a-z-]+>/g) || []).forEach(function (p) { if (s.indexOf(p) < 0) s.push(p); }); }); }); return s; }
  function fill(cmd, vals) { return cmd.replace(/<([a-z-]+)>/g, function (m, k) { return vals && vals[k] ? vals[k] : m; }); }
  function search(q, cat) {
    var w = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
    return LIST.filter(function (x) { if (cat && x.cat !== cat) return false; var hay = (x.task + ' ' + x.cmds.join(' ') + ' ' + x.explain + ' ' + x.cat).toLowerCase(); return w.every(function (t) { return hay.indexOf(t) >= 0; }); });
  }
  function cats() { var c = []; LIST.forEach(function (x) { if (c.indexOf(x.cat) < 0) c.push(x.cat); }); return c; }

  /** Plain-English meaning of each part of a git command. */
  var SUB = {
    add: 'Stage changes for the next commit', commit: 'Save staged changes as a snapshot', push: 'Upload commits to a remote', pull: 'Fetch and merge from the remote',
    fetch: 'Download new commits without changing your files', merge: 'Join another branch into this one', rebase: 'Replay commits on top of another base',
    reset: 'Move the branch pointer (and maybe the index and files)', restore: 'Put files back from a commit or the index', switch: 'Change branches',
    checkout: 'Change branches or restore files (older command)', branch: 'List, create, rename or delete branches', log: 'Show commit history', status: 'Show changed files',
    diff: 'Show line changes', stash: 'Put changes aside', clean: 'Delete untracked files', revert: 'Add a commit that undoes another', 'cherry-pick': 'Copy a commit here',
    tag: 'Name a commit, usually a release', remote: 'Manage remote addresses', clone: 'Copy a repository', init: 'Start a repository', rm: 'Remove files from Git',
    mv: 'Move or rename a file', show: 'Show one commit', blame: 'Show who changed each line', reflog: 'History of where HEAD has been', bisect: 'Binary-search for a bad commit',
    config: 'Read or change settings', worktree: 'Extra working folders', tag_: ''
  };
  var FLAGS = {
    '--hard': ['Also overwrites your files. Uncommitted work is lost.', 'danger'], '--soft': ['Keeps changes staged.', 'careful'], '--mixed': ['Keeps changes, unstaged (the default).', 'careful'],
    '--force': ['Overwrites the remote branch. Others can lose commits.', 'danger'], '-f': ['Force: skip a safety check.', 'danger'], '--force-with-lease': ['Force, but only if nobody else pushed meanwhile. Safer than --force.', 'careful'],
    '-D': ['Delete even if the branch is not merged.', 'danger'], '-d': ['Delete (refuses if unmerged).', 'careful'], '--delete': ['Delete it on the remote.', 'careful'],
    '-m': ['Message (or move/rename for git branch).', 'safe'], '-a': ['All tracked files (commit) or all branches (branch).', 'safe'], '-am': ['Stage tracked files and set the message.', 'safe'],
    '-A': ['Every change, including deletions.', 'safe'], '-u': ['Remember the remote branch for later pushes.', 'safe'], '--set-upstream': ['Remember the remote branch for later pushes.', 'safe'],
    '-c': ['Create the branch first.', 'safe'], '-b': ['Create the branch first (checkout).', 'safe'], '--amend': ['Rewrite the last commit.', 'careful'], '--no-edit': ['Keep the existing message.', 'safe'],
    '--staged': ['Only what is staged.', 'safe'], '--cached': ['Only the index; files on disk stay.', 'safe'], '--oneline': ['One line per commit.', 'safe'], '--graph': ['Draw the branch graph.', 'safe'],
    '--all': ['Every branch, not just this one.', 'safe'], '--decorate': ['Show branch and tag names.', 'safe'], '-n': ['Dry run: only show what would happen.', 'safe'], '--dry-run': ['Only show what would happen.', 'safe'],
    '-fd': ['Force and include folders: deletes untracked files and folders.', 'danger'], '-x': ['Also ignored files.', 'danger'], '--abort': ['Stop and go back to how it was before.', 'safe'],
    '--continue': ['Carry on after fixing conflicts.', 'safe'], '--rebase': ['Rebase instead of merge when pulling.', 'careful'], '--ff-only': ['Only fast-forward; refuse to make a merge commit.', 'safe'],
    '--no-ff': ['Always make a merge commit.', 'safe'], '--squash': ['Combine the branch into one change without committing.', 'safe'], '--global': ['For your user, every repository.', 'safe'],
    '--list': ['List them.', 'safe'], '-i': ['Interactive: choose what to do with each commit.', 'careful'], '--tags': ['Also tags.', 'safe'], '-p': ['Show the patch / pick hunks.', 'safe'],
    '-v': ['Verbose.', 'safe'], '--prune': ['Remove remote branches that are gone.', 'safe'], '--depth': ['Only the latest commits (shallow).', 'safe']
  };
  function explain(cmd) {
    var t = String(cmd || '').trim().split(/\s+/); if (t[0] !== 'git') return { error: 'Start with git, for example: git reset --hard HEAD~1' };
    var sub = t[1] || '', out = [{ part: 'git ' + sub, text: SUB[sub] || 'Git command "' + sub + '"' }], level = 'safe', rank = { safe: 0, careful: 1, danger: 2 };
    if (['reset', 'rebase', 'commit --amend'].indexOf(sub) >= 0 && level === 'safe') level = 'careful';
    t.slice(2).forEach(function (p) {
      var f = FLAGS[p] || (p.indexOf('=') > 0 && FLAGS[p.split('=')[0]]);
      if (f) { out.push({ part: p, text: f[0] }); if (rank[f[1]] > rank[level]) level = f[1]; }
      else if (/^HEAD(~\d*|\^+)?$/.test(p)) out.push({ part: p, text: p === 'HEAD' ? 'The commit you are on.' : 'Go back ' + (p.indexOf('~') > 0 ? (+p.split('~')[1] || 1) : p.split('^').length - 1) + ' commit(s) from HEAD.' });
      else if (/^origin\//.test(p)) out.push({ part: p, text: 'The copy of branch "' + p.slice(7) + '" from GitHub, as of the last fetch.' });
      else if (/^[0-9a-f]{7,40}$/.test(p)) out.push({ part: p, text: 'A commit id.' });
      else if (/^-/.test(p)) out.push({ part: p, text: 'An option (see git ' + sub + ' --help).' });
    });
    if (sub === 'clean' && t.indexOf('-n') < 0 && t.indexOf('--dry-run') < 0 && rank[level] < 2 && t.some(function (p) { return /^-\w*f/.test(p); })) level = 'danger';
    if (sub === 'push' && t.some(function (p) { return p === '--force' || p === '-f'; })) out.push({ part: 'tip', text: 'Prefer --force-with-lease.' });
    return { level: level, parts: out };
  }
  var COMMIT_TYPES = { feat: 'A new feature', fix: 'A bug fix', docs: 'Documentation only', style: 'Formatting, no code change', refactor: 'Code change that is not a fix or feature', perf: 'Faster code', test: 'Tests', build: 'Build or dependencies', ci: 'CI settings', chore: 'Other housekeeping', revert: 'Reverts a commit' };
  /** Conventional Commits message from parts. */
  function commitMsg(o) {
    var head = (o.type || 'feat') + (o.scope ? '(' + o.scope.trim() + ')' : '') + (o.breaking ? '!' : '') + ': ' + String(o.subject || '').trim();
    var parts = [head]; if (o.body && o.body.trim()) parts.push(o.body.trim());
    var foot = []; if (o.breaking) foot.push('BREAKING CHANGE: ' + (o.breakingNote || o.subject || '').trim()); if (o.issue) foot.push('Closes #' + String(o.issue).replace(/^#/, ''));
    if (foot.length) parts.push(foot.join('\n')); return parts.join('\n\n');
  }
  function lintMsg(msg) {
    var lines = String(msg || '').split('\n'), h = lines[0] || '', w = [], m = /^(\w+)(\([\w\-./ ]+\))?(!)?: (.+)$/.exec(h);
    if (!m) w.push('First line should look like "type(scope): what changed".'); else {
      if (!COMMIT_TYPES[m[1]]) w.push('"' + m[1] + '" is not a usual type. Use one of: ' + Object.keys(COMMIT_TYPES).join(', ') + '.');
      if (/\.$/.test(m[4])) w.push('Leave out the full stop at the end of the first line.');
      if (/^[A-Z]/.test(m[4]) && !/^[A-Z]{2,}/.test(m[4])) w.push('Start the description in lower case.');
      if (/^(added|fixed|changed|updated|removed)\b/i.test(m[4])) w.push('Write it as a command: "add", not "added".');
    }
    if (h.length > 72) w.push('First line is ' + h.length + ' characters; keep it under 72.');
    if (lines.length > 1 && lines[1] !== '') w.push('Leave a blank line after the first line.');
    return w;
  }
  var IGNORE = {
    Node: ['node_modules/', 'npm-debug.log*', 'yarn-error.log', '.pnpm-store/', 'dist/', 'build/', 'coverage/', '.next/', '.cache/'],
    Python: ['__pycache__/', '*.py[cod]', '.venv/', 'venv/', '*.egg-info/', '.pytest_cache/', '.mypy_cache/', 'dist/', 'build/'],
    Secrets: ['.env', '.env.*', '!.env.example', '*.pem', '*.key'],
    macOS: ['.DS_Store', '._*', '.AppleDouble'], Windows: ['Thumbs.db', 'Desktop.ini', '$RECYCLE.BIN/'],
    'VS Code': ['.vscode/*', '!.vscode/extensions.json', '!.vscode/settings.json'], JetBrains: ['.idea/', '*.iml'],
    Java: ['*.class', 'target/', '*.jar', '.gradle/', 'build/'], PHP: ['vendor/', 'composer.phar', '.phpunit.result.cache'], Logs: ['*.log', 'logs/', 'tmp/']
  };
  function gitignore(picks) {
    var seen = {}, out = [];
    (picks || []).forEach(function (p) { if (!IGNORE[p]) return; var lines = IGNORE[p].filter(function (l) { if (seen[l]) return false; seen[l] = 1; return true; }); if (lines.length) { if (out.length) out.push(''); out.push('# ' + p); out = out.concat(lines); } });
    return out.join('\n') + (out.length ? '\n' : '');
  }
  var ALIASES = [
    ['st', 'status -sb', 'Short status with branch'], ['co', 'switch', 'Switch branch'], ['cb', 'switch -c', 'New branch'], ['cm', 'commit -m', 'Commit with message'],
    ['lg', 'log --oneline --graph --decorate --all', 'History graph'], ['last', 'log -1 HEAD --stat', 'Last commit and files'], ['unstage', 'restore --staged', 'Unstage a file'],
    ['undo', 'reset --soft HEAD~1', 'Undo the last commit, keep changes'], ['amend', 'commit --amend --no-edit', 'Add staged changes to the last commit'], ['pushf', 'push --force-with-lease', 'Safer force push']
  ];
  function aliasCmds(keys) { return ALIASES.filter(function (a) { return !keys || keys.indexOf(a[0]) >= 0; }).map(function (a) { return 'git config --global alias.' + a[0] + " '" + a[1] + "'"; }); }

  return { explain: explain, COMMIT_TYPES: COMMIT_TYPES, commitMsg: commitMsg, lintMsg: lintMsg, IGNORE: IGNORE, gitignore: gitignore, ALIASES: ALIASES, aliasCmds: aliasCmds, LIST: LIST, placeholders: placeholders, fill: fill, search: search, cats: cats };
});
