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
- **Exit** closes the menu without changes.

You can also run `./publish` directly to publish an update.

The GitHub repository must have Pages enabled with the build source set to
**GitHub Actions**. Each push to `main` deploys the static site.

The scripts require Git, Python 3, nano, a configured `origin` remote, and
permission to push to the repository.

## Updates

- **1.0.0** — Welcome To S\_L\_WEB\!
