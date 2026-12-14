# S_L_WEB

Static website published with GitHub Pages.

## Publishing an update

Run `./mainpage` for the terminal menu:

- **Publish** opens `update<version>.txt` in nano after you select `1.0.0`,
  `1.0.1`, or `1.1.0` (for example, `update1.0.1.txt`). Save and exit nano;
  the description is added to this README and [the Updates page](updates.html),
  then committed and pushed to `main`.
- **Roll back** reverts and pushes only the latest commit created by `./publish`.
  The working tree must be clean.
- **Edit website code** opens a selected HTML, CSS, README, or script file in
  nano with line numbers and soft wrapping.
- **Screensaver** starts a terminal starfield; press `q` or Esc to return to the
  launchpad.
- **Exit** closes the menu without changes.

The release-note editor also uses nano with line numbers and soft wrapping.
You can also run `./publish` directly to publish an update.
Publish and rollback steps show a small progress animation instead of Git's
verbose success output; command details are shown if a step fails.
After a successful publish, the launchpad opens again with the GitHub Pages
URL and latest update at the top.

The GitHub repository must have Pages enabled with the build source set to
**GitHub Actions**. Each push to `main` deploys the static site.

The scripts require Git, Python 3, nano, a configured `origin` remote, and
permission to push to the repository.

## Updates
- **1.1.0** — More better commands

- **1.0.0** — Welcome To S\_L\_WEB\!
