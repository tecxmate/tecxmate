# Editing pages by hand and by agent

Both edit the same files, so neither overwrites the other's system.

| | By hand | By agent |
|---|---|---|
| Where | https://www.tecxmate.com/cms | the repository |
| Homepage blocks | Pages → Home page | `content/pages/home.json` |
| Product pages | Products | `content/products/<id>.json` |
| News posts | TecxBlogs | `content/news/<slug>.json`, one file per post |

**By hand:** sign in with your TECXMATE account (or the admin password, while one is set), edit, **Save** (keeps a draft), set the status to **Ready**, then
**Publish**. Publishing changes the live site after about 4 minutes. A draft is a pull request from a `cms/…` branch,
and this repository is public, so drafts can be read by others.

**By agent:** edit the JSON, run `node scripts/check-cms.mjs`, read `docs/PRODUCT_COPY_NOTES.md` first, and open a pull
request. Before starting, look for an open `cms/…` pull request on the same file: that is Niko's unfinished edit.

**Learn** (lessons and recipes) has its own section, and its menu is under Pages → Learn menu; a lesson shows once it is
in the menu and no longer marked as a draft. Format: `docs/LEARN_FORMAT.md`. The whole of `/learn` is off on the public
site until `SHOW_LEARN` is switched on in `lib/features.ts`; build with `NEXT_PUBLIC_LEARN_DRAFTS=1` for a preview.

**Preview:** the right-hand side shows the page as you type, with the site's own components: phone or computer, English
or Chinese, light or dark, and for a post its card too. The eye button hides it.

**A post** has a title, text, summary, cover caption and description, Google title and description, cover pictures,
category, date, author and web address. In the text, **+** adds a picture with a caption, or two side by side. To take a
post off the list, switch on **Hide from the TecxBlogs list**.

**A post by agent:** the text (`body`) is Markdown. A picture is `![what it shows](/news/file.jpg "caption")` on its own
line; two such lines together sit side by side. Raw HTML is removed. The file has the same name as its `slug`.

**Two languages, two addresses:** News, Learn and the product pages have an English address (`/blog`, `/learn`,
`/products`) and a Chinese one under `/zh`, so Google finds both. Links in a text are written without `/zh`; the site adds it for Chinese (`lib/local-path.ts`). Each
language has its own Google title and description.

## How it works
- The preview is `/cms/preview` in a frame (`components/cms-preview.tsx`); `public/cms/preview.js` sends it the words
  being edited. The page shows nothing when opened on its own.
- The editor is Decap CMS (MIT), as in tecxmate/webtecx; `app/cms/route.ts` is the login page, `public/cms/config.js`
  the fields. A new key in a content file needs a field there.
- `/api/cms/login` gives a session to an admin account (one day; `ADMIN_ACCOUNT_IDS` is checked on every use, so taking
  an ID off the list ends it) or for `ADMIN_PASSWORD` (7 days; changing or deleting the password ends these). Without `ADMIN_PASSWORD`
  the password form is gone. If TECXMATE Account is ever down, set `ADMIN_PASSWORD` again (type Secret) to get in. Signing out of `/admin` or the editor
  signs out of both. When someone leaves, take the ID off the list and change the password.
- `/api/cms/github` forwards to GitHub within the limits of `lib/cms-guard.ts`: only `content/pages`,
  `content/products`, `content/news`, `content/learn` and `public/uploads`, only through `cms/…` branches, and only the editor's own drafts can be
  published there. Uploads are pictures, films, PDF and Office files. When a draft is saved and again when it is published, the server
  compares every file with main.

## Setup (once)
Worker secret `CMS_GITHUB_TOKEN`: a fine-grained GitHub token for `tecxmate/tecxmate` only, with **Contents** and
**Pull requests** read and write. Set it in Cloudflare → tecxmate-site → Settings → Variables and Secrets.
Fine-grained tokens expire; when the editor says GitHub did not accept the token, make a new one.

## Not in the editor yet
Research, About, and the animated sections of the SkyTecx and VoiceTecx Enterprise pages (`app/lang`, their components).
