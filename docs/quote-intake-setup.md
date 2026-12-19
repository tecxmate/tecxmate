# Quote form intake: our own form, Telegram, Google Sheet and email

The `/quote` form posts to `/api/quote`, which (Niko, 2026-12-02: our own form, no third-party form service):

| Step | Where | Needs |
|---|---|---|
| **Saves** every request | Our R2 bucket, `private/leads/` (never served publicly) | nothing |
| **Lists** them | **/admin/leads** (admin password) | nothing |
| **Announces** it in the team chat | Telegram bot → team group | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` |
| **Adds a row** and **emails official@** | Google Sheet + its Apps Script | `LEADS_SHEET_URL`, `LEADS_SHEET_SECRET` |

Each channel fails on its own and is logged; the visitor sees an error only if the request could not be saved
*and* nobody was told. Resend, Jira and GitHub issues are no longer used.

Secrets go in Cloudflare: **Workers & Pages → tecxmate-site → Settings → Variables and Secrets → Add → type
"Secret"**. They take effect within a minute and survive deploys. Never paste them in chat or commit them.

---

## 1. Telegram (about 5 minutes)

1. In Telegram, open **@BotFather**, send `/newbot`, give it a name (e.g. "TECXMATE Leads") and a username ending in
   `bot`. BotFather replies with a **token**: that is `TELEGRAM_BOT_TOKEN`.
2. Create a group for the team (or use an existing one) and **add the bot** to it. Send any message in the group.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser (your token in place of `<TOKEN>`). Find
   `"chat":{"id":-100…` for your group: that number, minus sign included, is `TELEGRAM_CHAT_ID`.
4. Add both secrets in Cloudflare.

## 2. Google Sheet + email (about 10 minutes)

1. Create a Google Sheet in the company account, e.g. "Website quote requests".
2. **Extensions → Apps Script**. Replace the code with the script below. Change `SECRET` to a long random string
   (e.g. from a password manager). That same string is `LEADS_SHEET_SECRET`.
3. **Deploy → New deployment → type: Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and allow
   the permissions (Sheets and Gmail, for your own account). Copy the **Web app URL**: that is `LEADS_SHEET_URL`.
4. Add both secrets in Cloudflare.

The email is sent from the Google account that owns the script, to `NOTIFY`, with reply-to set to the enquirer.

```js
// TECXMATE website: quote requests → this sheet, and an email to the team.
const SECRET = 'PASTE-A-LONG-RANDOM-STRING-HERE' // the same value as LEADS_SHEET_SECRET in Cloudflare
const NOTIFY = 'official@tecxmate.com'

function doPost(e) {
  const d = JSON.parse(e.postData.contents)
  if (d.secret !== SECRET) return out({ ok: false, error: 'forbidden' })

  // a value starting with = + - @ would be read as a formula; store it as text
  const safe = (v) => (typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v || '')
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Received', 'Name', 'Company', 'Email', 'Phone', 'Prefers', 'Service', 'Budget', 'Timeline', 'Language', 'Details'])
  }
  sheet.appendRow([d.receivedAt, d.name, d.company, d.email, d.phone, d.preferredContact, d.service, d.budget, d.timeline, d.language, d.details].map(safe))

  const lines = [
    'New quote request from tecxmate.com', '',
    'Received: ' + d.receivedAt,
    'Name: ' + d.name,
    'Company: ' + (d.company || '—'),
    'Email: ' + (d.email || '—'),
    'Phone: ' + (d.phone || '—'),
    'Prefers: ' + d.preferredContact,
    'Service: ' + d.service + ' · Budget: ' + d.budget + ' · Timeline: ' + d.timeline,
    '', 'Details:', d.details, '',
    'All requests: https://www.tecxmate.com/admin/leads',
  ]
  const mail = { to: NOTIFY, subject: 'Quote request: ' + d.name + (d.company ? ' (' + d.company + ')' : ''), body: lines.join('\n') }
  if (d.email) mail.replyTo = d.email
  MailApp.sendEmail(mail)

  return out({ ok: true })
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)
}
```

If you change the script later, use **Deploy → Manage deployments → edit → New version**, so the URL stays the same.

## 3. Test

Send a request from https://www.tecxmate.com/quote marked as a test. Within a few seconds: a Telegram message in
the group, a new row in the sheet, an email at official@, and the request at /admin/leads. Cloudflare's logs for
`tecxmate-site` show `[quote] … is not configured` for any channel that is still missing a secret.
