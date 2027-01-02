# Git Cheat Sheet

Find the Git command for what you want to do, not the other way round. 61 recipes from setup to rescuing lost commits, each with a plain-English explanation and a risk label, and your own branch and file names filled in.

**Live demo:** https://itsmefaijas.github.io/git-cheatsheet/

## Features

- Search by task ("undo commit", "rename branch", "update fork") or browse by category
- Risk labels: **safe**, **careful** (rewrites history or files), **danger** (can delete work)
- Fill in placeholders once (`<branch>`, `<file>`, `<commit>`, `<url>`…) and every command updates
- Copy buttons on every line
- Modern commands (`git switch`, `git restore`) with notes on older equivalents
- "Fix a mistake" recipes: wrong branch, diverged pull, rejected push, merge conflicts, deleted files and branches, committed secrets
- Explain a command: paste any `git …` line to see what each part does and how risky it is
- Commit message builder for Conventional Commits, with a checker for messages you already wrote
- .gitignore maker (Node, Python, secrets, macOS, Windows, editors and more) with download
- Handy aliases you can paste once
- Star the recipes you use and print them as your own sheet

## Tested for real

The tests check that every subcommand exists in `git help -a`, and run a chain of the recipes in a scratch repository (commit, undo, branch, merge, rename, revert, squash, tag, wrong-branch rescue, unstage, restore a deleted file, abort a merge) to make sure they do what the page says.

## Run locally

Open `index.html`. Tests: `node --test` (needs git installed).

## License

MIT © Faijas · AutoTechServe
