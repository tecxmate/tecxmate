import { CMS_REPO } from "@/lib/cms-guard"

export const dynamic = "force-static"

/**
 * The content editor: Decap CMS (MIT), as in our WebTecx system. The page is only a login box; the editor itself
 * loads after the password is accepted, pinned to one version by its hash. Fields: public/cms/config.js.
 */
const DECAP = "https://unpkg.com/decap-cms@3.19.0/dist/decap-cms.js"
const DECAP_HASH = "sha384-MAdObDadoqoePDQvPhzv1agDE3KloGTIeks4xnidQUtcLLejonvqG0S6cAMuNa2D"

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Edit tecxmate.com</title>
<link rel="icon" href="/favicon.svg">
<style>
  #login { min-height: 100dvh; display: grid; place-items: center; padding: 24px; box-sizing: border-box;
    font-family: Inter, system-ui, -apple-system, "PingFang TC", sans-serif; background: #f5f5f7; color: #141414; }
  #login[hidden] { display: none; }
  #login form { width: 100%; max-width: 360px; background: #fff; border-radius: 20px; padding: 32px 28px; box-sizing: border-box; }
  #login h1 { font-size: 24px; margin: 0 0 6px; letter-spacing: -0.02em; }
  #login p { margin: 0 0 22px; color: #6e6e73; font-size: 15px; line-height: 1.5; }
  #login label { display: block; font-size: 14px; font-weight: 600; margin-bottom: 6px; }
  #login input { width: 100%; box-sizing: border-box; font: inherit; font-size: 16px; padding: 12px 14px; border: 1px solid #86868b; border-radius: 10px; }
  #login input:focus-visible { outline: 2px solid #8551f3; outline-offset: 1px; }
  #login button { width: 100%; margin-top: 16px; padding: 14px; border: 0; border-radius: 999px; background: #8551f3; color: #fff; font: inherit; font-weight: 600; font-size: 16px; cursor: pointer; }
  #login button:disabled { opacity: .6; }
  #login a.go { display: block; margin-top: 18px; box-sizing: border-box; width: 100%; padding: 14px; border-radius: 999px; background: #8551f3; color: #fff; font-weight: 600; font-size: 16px; text-align: center; text-decoration: none; }
  #login a.go[hidden] { display: none; }
  #login details { margin-top: 22px; font-size: 15px; } #login summary { color: #6e6e73; cursor: pointer; margin-bottom: 14px; }
  #login .err { color: #b3261e; margin: 12px 0 0; min-height: 1.5em; font-size: 14px; }
</style>
</head>
<body>
<div id="login" hidden>
  <form>
    <h1>Edit tecxmate.com</h1>
    <a class="go" hidden href="/api/admin/session/login?back=/cms">Sign in with TECXMATE</a>
    <details open><summary>Use the admin password</summary>
      <label for="p">Password</label>
      <input id="p" type="password" autocomplete="current-password" required>
      <button type="submit">Sign in</button>
    </details>
    <p class="err" role="alert"></p>
  </form>
</div>
<script src="/cms/preview.js"></script>
<script src="/cms/config.js"></script>
<script>
(function () {
  var KEY = "decap-cms-user", REPO = ${JSON.stringify(CMS_REPO)};
  var box = document.getElementById("login"), form = box.querySelector("form"), err = box.querySelector(".err"), btn = form.querySelector("button");
  function show(message) { box.hidden = false; btn.disabled = false; err.textContent = message || "";
    // The account button only when that way in is set up on this server.
    fetch("/api/admin/session").then(function (r) { return r.json(); }).then(function (d) {
      box.querySelector("a.go").hidden = !d.ready; var more = box.querySelector("details"); more.hidden = d.ready && !d.password; if (d.ready && !message) more.open = false;
    }).catch(function () {});
  }
  function saved() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function live(u) { try { return JSON.parse(atob(u.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).exp > Date.now(); } catch (e) { return false; } }
  function start() {
    // Decap's own log-out clears the session. End the admin session too, or this page would sign the person in again.
    var proto = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (k) { proto.call(this, k); if (this === localStorage && k === KEY) {
      var back = function () { location.replace("/cms"); };
      fetch("/api/admin/session/logout", { method: "POST", redirect: "manual" }).then(back, back);
    } };
    window.CMS_MANUAL_INIT = true;
    var s = document.createElement("script");
    s.src = ${JSON.stringify(DECAP)}; s.integrity = ${JSON.stringify(DECAP_HASH)}; s.crossOrigin = "anonymous";
    s.onload = function () { box.hidden = true; window.startTecxmateCms(window.CMS); };
    s.onerror = function () { show("The editor could not load. Check the connection and try again."); };
    document.body.appendChild(s);
  }
  function enter(token) {
    localStorage.setItem(KEY, JSON.stringify({ token: token, backendName: "github", login: "tecxmate-editor", name: "TECXMATE editor" }));
    check(token);
  }
  // Check the content connection first, so a problem is explained here.
  function check(token) {
    fetch("/api/cms/github/repos/" + REPO, { headers: { Authorization: "token " + token } }).then(function (r) {
      if (r.ok) return start();
      if (r.status === 401) { localStorage.removeItem(KEY); return show("Please sign in again."); }
      show(r.status === 503 ? "The editor is not connected yet: CMS_GITHUB_TOKEN is missing on the server." : "GitHub did not accept the editor's token (" + r.status + ").");
    }).catch(function () { show("No connection. Try again."); });
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); btn.disabled = true; err.textContent = "";
    fetch("/api/cms/login", { method: "POST", headers: { "x-admin-password": document.getElementById("p").value } })
      .then(function (r) { return r.json().then(function (d) { return { r: r, d: d }; }); })
      .then(function (x) {
        if (!x.r.ok) return show(x.d.error === "not_configured" ? "ADMIN_PASSWORD is not set on the server." : "Wrong password.");
        enter(x.d.token);
      }).catch(function () { show("No connection. Try again."); });
  });
  var u = saved();
  if (u && live(u)) check(u.token); else {
    localStorage.removeItem(KEY);
    // Already signed in with an admin account: straight to the editor.
    fetch("/api/cms/login", { method: "POST" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d && d.token) enter(d.token); else show();
    }).catch(function () { show(); });
  }
})();
</script>
</body>
</html>`

export function GET() {
  return new Response(PAGE, {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "X-Frame-Options": "DENY" },
  })
}
