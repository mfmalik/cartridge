# Cartridge

Mobile-first workout, calendar and morning weigh-in tracker with a SNES look.
No server, no account: data stays in your browser's `localStorage`.

## Deploy on GitHub Pages (free)

**In the browser**
1. Sign in at github.com and choose **New repository**. Name it `cartridge`, set it to **Public** (needed for free Pages), and create it.
2. Unzip the download. On the new repo page choose **uploading an existing file**, drag in everything *inside* the `cartridge` folder (including `icons` and `src`), and **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment* pick **Deploy from a branch**, then branch **main**, folder **/ (root)**, and **Save**.
4. Wait a minute or two, then open `https://YOUR-USERNAME.github.io/cartridge/`.

**Or with git**, from inside the `cartridge` folder:
```bash
git init && git add . && git commit -m "Cartridge"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cartridge.git
git push -u origin main
```
Then do steps 3 and 4.

## Add to your home screen
- **iPhone (Safari):** open the site, tap **Share → Add to Home Screen**.
- **Android (Chrome):** menu **⋮ → Add to Home screen / Install app**.

Start logging **from the home screen icon**. On iPhone it keeps storage separate from Safari.
To bring logs across from somewhere else, use Settings → Export JSON there, then Import JSON here.

## Backups
Settings (gear) → **Export JSON**. Do it every week or two; clearing browser data deletes your logs.

## Tweaking
`index.html` is the built app. Edit the files in `src/`, then rebuild:
```bash
npm install
npm run build
```
Commit the new `index.html` with your changes.

| File | What's in it |
|---|---|
| `src/config.js` | start weight, calendar start date, session and rest options, colors |
| `src/exercises.js` | exercise list, form cues, swaps, photo links |
| `src/calories.js` | calorie-burn estimate (activity values, minutes per set) |
| `src/figures.jsx` | the movement diagrams |
| `src/styles.css` | all styling |
| `src/Today.jsx`, `Calendar.jsx`, `Weight.jsx`, `Library.jsx`, `Settings.jsx` | one screen each |

To tweak in Claude, attach the file you want changed (usually one from `src/`).

The repo and site are public, so the defaults in `src/config.js` (such as your start weight) are visible to anyone. Your logs are not uploaded.
