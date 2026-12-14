# S_L_WEB

Static website presented inside an Android-style phone frame on larger screens
and edge-to-edge on smaller screens. The homepage shows browser-reported device
details; mobile firmware and BIOS information is not available to ordinary web
pages.

The **Tools** page contains browser-based utilities. The old `embed.html` URL
redirects to Tools.
The **Showcase** page brings gallery highlights and live device stats together.
The home screen opens each page as an Android-style app. **Settings** saves the
theme, accent, wallpaper, and optional idle-screensaver preferences in the
current browser. **Lock screen** is a visual demo, not a security feature.
Placeholder About, Services, Projects, Gallery, and Contact pages have been
removed until they have real content.

## Publishing an update

Run `./mainpage` for the terminal launchpad. It shows the Pages URL, current
release, branch, workspace status, and a rotating welcome message. Navigate
with the arrow keys or number keys:

- **Publish** calculates the next version from the latest release. Choose a
  patch fix (for example, `1.0.0` becomes `1.0.1`) or a minor update (`1.0.1`
  becomes `1.1.0`). The first release starts at `1.0.0`. It opens
  `update<version>.txt` in nano (for example, `update1.0.1.txt`). Save and exit
  nano; the description is added to this README and [the Updates page](updates.html),
  then committed and pushed to `main`.
- **Roll back** reverts and pushes only the latest commit created by `./publish`.
  The working tree must be clean.
- **Edit website code** opens a selected HTML, CSS, README, or script file in
  nano with line numbers and soft wrapping.
- **Screensaver** starts a terminal starfield; press `q` or Esc to return to the
  launchpad.
- **AI app builder** asks what you want Copilot to build or change, then starts
  an interactive Copilot session with that prompt in the website folder. You
  can follow its work, continue the conversation, and review its normal
  permission prompts.
- **Exit** closes the menu without changes.

The release-note editor also uses nano with line numbers and soft wrapping.
You can also run `./publish` directly to publish an update.
Publish and rollback steps show a small progress animation instead of Git's
verbose success output; command details are shown if a step fails.
After a successful publish, the launchpad opens again with the GitHub Pages
URL and latest update at the top.

The GitHub repository must have Pages enabled with the build source set to
**GitHub Actions**. Each push to `main` deploys the static site.

Visit the site once while online to cache its pages and local assets for offline
use. Games work offline; the Spotify music embed requires an internet connection.

The scripts require Git, Python 3, nano, a configured `origin` remote, and
permission to push to the repository.

## Updates
- **1.3.0** — update
- **1.2.1** — Fix the embed showcase and combine gallery with live device stats\.
- **1.2.0** — BIG UPDAtE NEW rEDESINE
- **1.1.0** — More better commands

- **1.0.0** — Welcome To S\_L\_WEB\!
