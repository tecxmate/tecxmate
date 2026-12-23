# Editing pages by hand and by agent

Both edit the same files, so neither overwrites the other's system.

| | By hand | By agent |
|---|---|---|
| Where | https://www.tecxmate.com/cms | the repository |
| Homepage blocks | Pages → Home page | `content/pages/home.json` |
| Product pages | Products | `content/products/<id>.json` |
| News posts | News → News posts | `content/news/posts.json` |

**By hand:** sign in with the admin password, edit, **Save** (keeps a draft), set the status to **Ready**, then
**Publish**. Publishing changes the live site after about 4 minutes. A draft is a pull request from a `cms/…` branch,
and this repository is public, so drafts can be read by others.

**By agent:** edit the JSON, run `node scripts/check-cms.mjs`, read `docs/PRODUCT_COPY_NOTES.md` first, and open a pull
request. Before starting, look for an open `cms/…` pull request on the same file: that is Niko's unfinished edit.

## How it works
- The editor is Decap CMS (MIT), as in tecxmate/webtecx; `app/cms/route.ts` is the login page, `public/cms/config.js`
  the fields. A new key in a content file needs a field there.
- `/api/cms/login` checks `ADMIN_PASSWORD` and gives a 7-day session. Changing the password ends every session.
- `/api/cms/github` forwards to GitHub within the limits of `lib/cms-guard.ts`: only `content/pages`,
  `content/products`, `content/news/posts.json` and `public/uploads`, only through `cms/…` branches, and only the editor's own drafts can be
  published there.

## Setup (once)
Worker secret `CMS_GITHUB_TOKEN`: a fine-grained GitHub token for `tecxmate/tecxmate` only, with **Contents** and
**Pull requests** read and write. Set it in Cloudflare → tecxmate-site → Settings → Variables and Secrets.
Fine-grained tokens expire; when the editor says GitHub did not accept the token, make a new one.

## Not in the editor yet
Research, About, and the animated sections of the SkyTecx and VoiceTecx Enterprise pages (`app/lang`, their components).
