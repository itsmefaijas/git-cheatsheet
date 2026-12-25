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
  return { LIST: LIST, placeholders: placeholders, fill: fill, search: search, cats: cats };
});
