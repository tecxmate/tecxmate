// The preview beside the editor at /cms, and the picture blocks of the post editor.
// The preview is the site itself: /cms/preview draws the page with the site's own components from the words being edited.
(function (root) {
  const CSS = `
    body { margin: 0; }
    .tp { position: fixed; inset: 0; display: flex; flex-direction: column; background: #e8e8ed; font: 13px Inter, system-ui, -apple-system, "PingFang TC", sans-serif; }
    .tp-bar { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; padding: 8px 12px; background: #fff; border-bottom: 1px solid #d2d2d7; }
    .tp-set { display: flex; background: #f0f0f3; border-radius: 999px; padding: 2px; }
    .tp-set button { font: inherit; border: 0; background: none; color: #1d1d1f; border-radius: 999px; padding: 5px 11px; cursor: pointer; white-space: nowrap; }
    .tp-set button[aria-pressed="true"] { background: #8551f3; color: #fff; }
    .tp-set button:focus-visible { outline: 2px solid #8551f3; outline-offset: 1px; }
    .tp-stage { flex: 1; min-height: 0; position: relative; overflow: hidden; }
    .tp-stage iframe { position: absolute; top: 0; border: 0; background: #fff; transform-origin: 0 0; }`;
  const WIDTH = { phone: 390, computer: 1280 };

  // Which block of a list the writer is in: the preview brings it into view (home page).
  let focus;
  const listeners = new Set();
  const outer = () => [...document.querySelectorAll("[class*=SortableListItem]")].filter((el) => !el.parentElement.closest("[class*=SortableListItem]"));
  const follow = (event) => {
    let item = event.target.closest && event.target.closest("[class*=SortableListItem]");
    while (item && item.parentElement.closest("[class*=SortableListItem]")) item = item.parentElement.closest("[class*=SortableListItem]");
    const i = item ? outer().indexOf(item) : -1;
    if (i >= 0 && i !== focus) { focus = i; listeners.forEach((f) => f()); }
  };

  // A picture that was just added is not on the site yet: show the editor's own copy of it.
  const withDraftPictures = (value, getAsset) => {
    if (typeof value === "string") return value.replace(/\/uploads\/[^\s")]+/g, (path) => String(getAsset(path) || path));
    if (Array.isArray(value)) return value.map((v) => withDraftPictures(v, getAsset));
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withDraftPictures(v, getAsset)]));
    return value;
  };

  const template = (kind) => root.createClass({
    getInitialState() { return { size: "phone", language: "en", dark: false, view: "page", width: 0, height: 0 }; },
    componentDidMount() {
      this.pane = this.stage.ownerDocument.defaultView;
      this.ready = (e) => { if (e.data && e.data.type === "tecxmate-preview-ready" && e.source === this.frame.contentWindow) { this.isReady = true; this.send(); } };
      this.measure = () => this.setState({ width: this.stage.clientWidth, height: this.stage.clientHeight });
      this.focused = () => this.send();
      this.pane.addEventListener("message", this.ready);
      this.pane.addEventListener("resize", this.measure);
      listeners.add(this.focused);
      this.measure();
      // set last, so the page cannot say it is ready before anyone listens
      this.frame.src = location.origin + "/cms/preview";
    },
    componentWillUnmount() {
      this.pane.removeEventListener("message", this.ready);
      this.pane.removeEventListener("resize", this.measure);
      listeners.delete(this.focused);
      clearTimeout(this.timer);
      focus = undefined;
    },
    componentDidUpdate(before) {
      clearTimeout(this.timer);
      this.timer = setTimeout(this.send, before.entry !== this.props.entry ? 150 : 0);
    },
    send() {
      if (!this.isReady || !this.frame) return;
      const { language, dark, view } = this.state;
      const data = withDraftPictures(this.props.entry.get("data").toJS(), this.props.getAsset);
      this.frame.contentWindow.postMessage({ type: "tecxmate-preview", kind, data, language, dark, view, focus: kind === "home" ? focus : undefined }, location.origin);
    },
    choice(key, options) {
      const h = root.h;
      return h("div", { className: "tp-set", role: "group" }, options.map(([value, label]) =>
        h("button", { key: label, type: "button", "aria-pressed": this.state[key] === value, onClick: () => this.setState({ [key]: value }) }, label)));
    },
    render() {
      const h = root.h, { size, width, height } = this.state, wide = WIDTH[size];
      const scale = width ? Math.min(1, width / wide) : 1;
      return h("div", { className: "tp" },
        h("style", {}, CSS),
        h("div", { className: "tp-bar" },
          this.choice("size", [["phone", "Phone"], ["computer", "Computer"]]),
          this.choice("language", [["en", "English"], ["zh", "中文"]]),
          this.choice("dark", [[false, "Light"], [true, "Dark"]]),
          kind === "news" ? this.choice("view", [["page", "Post"], ["card", "Card"]]) : null),
        h("div", { className: "tp-stage", ref: (el) => { if (el) this.stage = el; } },
          h("iframe", {
            title: "Preview", ref: (el) => { this.frame = el; },
            style: { width: wide, height: height / scale, left: Math.max(0, (width - wide * scale) / 2), transform: `scale(${scale})` },
          })));
    },
  });

  // Pictures in a post, written as ![what it shows](address "caption"); lib/news-markdown.ts draws them.
  const ONE = String.raw`!\[((?:\\.|[^\]\\])*)\]\(\s*(\S+?)(?:\s+"((?:\\.|[^"\\])*)")?\s*\)`;
  const read = (s) => (s || "").replace(/\\([^\w\s])/g, "$1");
  const oneLine = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const write = (image, alt, caption) =>
    `![${oneLine(alt).replace(/([\\\[\]])/g, "\\$1")}](${String(image || "").replace(/ /g, "%20")}${oneLine(caption) ? ` "${oneLine(caption).replace(/([\\"])/g, "\\$1")}"` : ""})`;
  const pictureFields = (n = "", label = "Picture") => [
    { name: `image${n}`, label, widget: "image" },
    { name: `caption${n}`, label: `Caption${n && ` ${n}`}`, widget: "string", required: false, hint: "Shown under the picture." },
    { name: `alt${n}`, label: `What it shows${n && ` ${n}`}`, widget: "string", required: false, hint: "Read aloud to people who cannot see it." },
  ];

  root.registerTecxmatePreview = (CMS, collections) => {
    CMS.registerEditorComponent({
      id: "image", label: "Picture", fields: pictureFields(), pattern: new RegExp(`^${ONE}$`),
      fromBlock: (m) => ({ alt: read(m[1]), image: m[2], caption: read(m[3]) }),
      toBlock: (d) => write(d.image, d.alt, d.caption),
      toPreview: () => "",
    });
    CMS.registerEditorComponent({
      id: "pair", label: "Two pictures side by side", fields: [...pictureFields("1", "First picture"), ...pictureFields("2", "Second picture")],
      pattern: new RegExp(`^${ONE}[ \\t]*\\n${ONE}$`),
      fromBlock: (m) => ({ alt1: read(m[1]), image1: m[2], caption1: read(m[3]), alt2: read(m[4]), image2: m[5], caption2: read(m[6]) }),
      toBlock: (d) => `${write(d.image1, d.alt1, d.caption1)}\n${write(d.image2, d.alt2, d.caption2)}`,
      toPreview: () => "",
    });
    document.addEventListener("focusin", follow);
    document.addEventListener("click", follow);
    for (const c of collections) {
      if (c.folder) CMS.registerPreviewTemplate(c.name, template(c.name));
      else for (const f of c.files) CMS.registerPreviewTemplate(f.name, template(c.name === "pages" ? f.name : "product"));
    }
  };
})(window);
