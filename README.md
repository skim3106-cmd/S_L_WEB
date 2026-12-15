# S_L_WEB

The root `index.html` is a terminal-style bootloader. Choose Android to see a
simulated BIOS and boot sequence, then enter the full-screen Android-style
website in `android/`. Add more boot choices in `bootloader.js`. The BIOS screen
is a visual simulation; a website cannot read or run a device's real firmware.

The Android **Files** app uses simulated files stored only in this browser.
Deleting a simulated system file opens a corruption screen and Recovery, where
you can restore the Android demo. No real device files are accessed or changed.
**Tools** contains browser-based utilities. The old `android/embed.html` URL
redirects to Tools. **Showcase** brings gallery highlights and live device
stats together. **Settings** saves the theme, accent, wallpaper, and optional
idle-screensaver preferences in the current browser. **Lock screen** is a
visual demo, not a security feature.
Settings can optionally set a browser-only PIN for the demo lock screen.
**Recovery** offers website-only controls; open it ten times from an app icon
to reveal its advanced settings. Neither feature changes or secures the phone.
Placeholder About, Services, Projects, Gallery, and Contact pages have been
removed until they have real content.

## Publishing an update

Run `./mainpage` for the terminal launchpad. It shows the Pages URL, current
release, branch, workspace status, and a rotating welcome message. Navigate
with the arrow keys or number keys:

- **Publish** calculates the next version from the latest release. Choose a
  patch fix (for example, `1.0.0` becomes `1.0.1`), a minor update (`1.0.1`
  becomes `1.1.0`), or a major update (`1.3.0` becomes `2.0.0`). The first
  release starts at `1.0.0`. With the Copilot CLI installed, you can have AI
  read changed source files to draft the release description; confirm before
  source context is sent to Copilot, then review and edit the draft in nano.
  Or create a local metadata-only draft or write the description manually.
  Press Ctrl-C before commit/push to cancel the release. It opens
  `update<version>.txt` in nano (for example, `update1.0.1.txt`). Save and exit
  nano; the description is added to this README and [the Updates page](android/updates.html),
  then committed and pushed to `main`.
- **Roll back** reverts and pushes only the latest commit created by `./publish`.
  The working tree must be clean.
- **Edit website code** opens a selected HTML, CSS, README, or script file in
  nano with line numbers and soft wrapping.
- **Live preview** starts a local website server that automatically refreshes
  the browser when files change. Forward port 8000 in VS Code and open the
  displayed URL; press Ctrl-C to return to the launchpad.
- **Launchpad settings** saves a terminal color theme, live-preview port,
  default menu selection, and visibility of optional menu actions.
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
- **4.0.0** — Vetter labchpad
- **3.0.0** — This release adds an Android\-style interface with app launcher, terminal, arcade games, quick tools, live device stats, screensaver, lock screen, settings, recovery simulation, and offline support\. It also introduces a new bootloader, responsive themes, browser\-only PIN protection, and release publishing and live\-preview tools\.
- **2.0.0** — Android and grouped pages\.
- **1.3.0** — update
- **1.2.1** — Fix the embed showcase and combine gallery with live device stats\.
- **1.2.0** — BIG UPDAtE NEW rEDESINE
- **1.1.0** — More better commands

- **1.0.0** — Welcome To S\_L\_WEB\!
