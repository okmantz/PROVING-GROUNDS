# Proving Grounds

A writing app: daily practice, manuscripts, courses, a line editor, and a publishing desk.
Plain HTML, CSS and JavaScript. No build step.

## Put it live (GitHub Pages)

1. Copy everything in this folder to the root of the repo (including the empty `.nojekyll` file) and push to `main`.
   `.nojekyll` tells GitHub Pages to serve every file as-is. Without it, Pages silently skips any file or folder
   whose name starts with `_` or `.`. Never name an app file with a leading underscore.
2. Repo → **Settings → Pages → Deploy from a branch → `main` / `(root)`**.
3. Open `https://okmantz.github.io/PROVING-GROUNDS/`.

## Turn on real accounts and sync (about 10 minutes)

Without this step, accounts and work live only in the browser where they were made.
GitHub Pages only serves files, so syncing across devices needs a database.

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor** → paste all of `supabase/schema.sql` → **Run**.
3. **Authentication → URL Configuration**: set **Site URL** and add a **Redirect URL** of
   `https://okmantz.github.io/PROVING-GROUNDS/`.
4. Copy the **Project URL** and the **publishable (anon) key** into `js/config.js`. Commit and push.

Notes:
- Never put the `secret` / `service_role` key in this repo.
- Supabase's built-in email sender is heavily rate-limited. Before inviting real users, add your own SMTP
  provider under Authentication settings.
- Free projects can be paused after a period of inactivity.
- Already used the app in device mode? Settings → Download backup, then restore it in your cloud account.

## AI coach (optional)

Each writer pastes their own Anthropic API key in Settings. It stays in their browser. The model is set in
`js/config.js`. Everything else works without it.

## Layout

    index.html            page shell
    css/app.css           design system (light and dark)
    js/boot-guard.js      shows a fix-it screen if the app ever fails to load
    js/main.js            routing and app shell
    js/lib/               storage, accounts, sync, AI
    js/views/             one file per screen
    js/disciplines/       art forms: courses, drills, directory, letters, analysis
    supabase/schema.sql   database and security rules

## Adding music or visual art

`js/disciplines/registry.js` lists the packs. Copy the shape of `disciplines/writing/pack.js`
(forms, courses, drills, prompts, directory, paths, generators, analyze), then enable it.
Two things still assume writing and need work at that point: the studio editor (text only), and a
discipline switcher in the shell. Storage, accounts, habit tracking, pipeline and portfolio are generic.

## Keeping content current

Agency, market and job links are in `js/disciplines/writing/directory.js` (compiled December 2026).
Check them a few times a year. Live jobs come from the public Jobicy API, with attribution.

After changing files, bump `CACHE` in `sw.js` if you add or rename any.

## If the app is stuck on the title screen

After about nine seconds (or at once if a file is missing) the app shows "could not start" with two buttons.
**Clear saved app files and reload** removes the offline copy and fetches everything fresh; your writing is not touched.
If it still fails, open the browser's developer tools → Network and look for a red 404: that file is missing from the repo.
