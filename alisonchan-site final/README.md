# alisonchan.co

My portfolio. Plain HTML, CSS and JavaScript: no build step, no libraries.

## What's in here

```
index.html                 Homepage
work/one-system.html       Case study: One system for 30+ pages
work/four-footers.html     Case study: Four footers, one task list
work/girls-trip.html       Case study: Where are we going, girls?
css/site.css               All the styles, in labelled sections
js/site.js                 All the interactions, in labelled sections
images/                    Project images, travel photos, app screens
favicon.svg                The ac smiley, used as the browser tab icon
```

## Preview it on your computer

Double-click `index.html` to open it in your browser. Everything works this way,
including the page transitions.

## Before it goes live

Search the HTML for `TODO` and the square brackets `[` to find these:

- [ ] If you change your LinkedIn address, update it in the `index.html` footer.
- [ ] One system: one line on the earlier research, a result you can share, and what you'd do differently.
- [ ] Girls trip: free-to-use trip photos in the app screens, and your developer friend's OK to quote him.

## Put it on GitHub Pages

1. Sign in to GitHub and open the repository your current site uses
   (often named `yourusername.github.io`). Or create a new public repository.
2. Click **Add file → Upload files**, then drag in everything in this folder
   (the files and the `css`, `js`, `images` and `work` folders). Click **Commit changes**.
   If you're replacing the old site, delete its old files first.
3. Go to **Settings → Pages**. Under "Build and deployment", choose
   **Deploy from a branch**, then branch **main** and folder **/ (root)**. Save.
4. After a minute or two the site is live at the address shown on that page.

## Connect alisonchan.co

1. In GitHub: **Settings → Pages → Custom domain**, type `alisonchan.co`, and save.
   GitHub adds a file named `CNAME` to the repository. Keep it.
2. In Namecheap: **Domain List → Manage → Advanced DNS**. Delete any parking records, then add:

   | Type  | Host | Value                     |
   |-------|------|---------------------------|
   | A     | @    | 185.199.108.153           |
   | A     | @    | 185.199.109.153           |
   | A     | @    | 185.199.110.153           |
   | A     | @    | 185.199.111.153           |
   | CNAME | www  | yourusername.github.io.   |

3. Wait for it to connect (minutes to a day). Then tick **Enforce HTTPS** in the Pages settings.
4. For alisonphan.com: in Namecheap, under **Redirect Domain**, point it to
   `https://alisonchan.co` with a permanent (301) redirect, so old links keep working.

## Making changes

- **Words:** edit the HTML files directly.
- **Colours and fonts:** the tokens at the top of `css/site.css`.
- **A new project:** in `index.html`, copy one `work-card` link and its matching block
  in `work-texts`, give both the same `data-key`, and set `data-bg` to the project colour.
  Then copy a case study page in `work/` and edit it. `data-tags` sets which filters show it
  (`research`, `systems`, `personal`).
- **Transitions:** the intro plays once per visit. The "Replay intro" button in the footer
  plays it again. People who turn on reduced motion get no transitions at all.
