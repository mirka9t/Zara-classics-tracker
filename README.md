# Zara-classics-tracker

**My Classics Journey**: a night-library reading tracker for 40 classic books. It has full spoiler summaries, page progress, daily streaks, reading sessions and trophies. It works offline and installs on a phone as an app.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page layout and styles |
| `books.js` | The 40 books (stories, characters, themes) and the quotes |
| `app.js` | Progress, streaks, reading log, trophies, book sheet, sessions |
| `fx.js` | Starry skies, falling stars, celebrations, ambient sounds |
| `sw.js`, `manifest.webmanifest`, `icons/` | Make it installable and let it work offline |

Keep the order of books in `books.js`: saved progress is linked to each book's position.

## Put it on your phone

A phone can only install the app from a web address (https), not from a file. You can host it for free with GitHub Pages:

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then click **Save**.
3. After a minute, open the address GitHub shows you (for example `https://<username>.github.io/Zara-classics-tracker/`) on your phone.
4. Install it:
   - **iPhone:** in Safari, tap **Share → Add to Home Screen**.
   - **Android:** in Chrome, tap **⋮ → Install app**.

Another option is to drag the folder onto <https://app.netlify.com/drop>.

Progress is saved separately on each device and browser. To move it, use **Export backup** and **Import backup**.

## Try it on your computer

Open `index.html` directly, or run `python3 -m http.server` in this folder and visit <http://localhost:8000> to test offline mode and installing.

## After you change a file

Raise the version in `sw.js` (`const V='classics-v2'` becomes `classics-v3`, and so on). Installed copies then pick up the change.
