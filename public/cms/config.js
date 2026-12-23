// The fields of the content editor at /cms. Every key in content/pages, content/products and content/news needs a field here:
// node scripts/check-cms.mjs checks that. An agent edits the same JSON files directly in git.
(function (root) {
  // English and Chinese side by side
  const bi = (name, label, opt = {}) => {
    const { long, hint, required = true, collapsed = false } = opt;
    const widget = long ? "text" : "string";
    return {
      name, label, widget: "object", collapsed, required, ...(hint ? { hint } : {}),
      summary: "{{fields.en}}",
      fields: [
        { name: "en", label: "English", widget, required },
        { name: "zh", label: "繁體中文", widget, required },
      ],
    };
  };
  const show = { name: "show", label: "Show this block", widget: "boolean", default: true, required: false };
  const buttons = (hint) => ({
    name: "buttons", label: "Buttons", label_singular: "button", widget: "list", required: false, collapsed: true, summary: "{{fields.label.en}}",
    ...(hint ? { hint } : {}),
    fields: [
      bi("label", "Text"),
      { name: "href", label: "Link", widget: "string", hint: "A page here (/quote) or a full address (https://…)" },
      { name: "primary", label: "Main (purple) button", widget: "boolean", default: false, required: false },
    ],
  });
  const hidden = (name) => ({ name, widget: "hidden", required: false });

  const home = {
    name: "home", label: "Home page", file: "content/pages/home.json",
    fields: [{
      name: "blocks", label: "Blocks", label_singular: "block", widget: "list", typeKey: "type", collapsed: true,
      hint: "Drag to reorder. Open a block to edit it or hide it. Add a Text block for something new.",
      types: [
        { name: "hero", label: "Top: product line-up", widget: "object", summary: "Top: product line-up", fields: [show] },
        { name: "stories", label: "Our Stories", widget: "object", summary: "Our Stories", fields: [show] },
        { name: "news", label: "Latest news", widget: "object", summary: "Latest news", fields: [show] },
        { name: "team", label: "Team", widget: "object", summary: "Team", fields: [show] },
        {
          name: "text", label: "Text", widget: "object", summary: "Text: {{fields.title.en}}",
          fields: [
            show, bi("title", "Heading"), bi("body", "Text", { long: true, hint: "Leave an empty line to start a new paragraph." }),
            { name: "image", label: "Picture", widget: "image", required: false },
            bi("imageAlt", "What the picture shows", { required: false, collapsed: true, hint: "Read aloud to people who cannot see it." }),
            buttons(),
          ],
        },
        {
          name: "cta", label: "Closing band", widget: "object", summary: "Closing band: {{fields.title.en}}",
          fields: [show, bi("title", "Heading"), bi("body", "Text", { long: true }), buttons()],
        },
      ],
    }],
  };

  const productFields = (skytecx) => [
    hidden("id"), hidden("name"), hidden("suffix"), hidden("icon"),
    bi("tagline", "Tagline", { required: false, collapsed: true }),
    bi("sub", "Short description"),
    bi("line", "Opening sentence", { long: true }),
    bi("summary", "Closing sentence", { long: true }),
    bi("status", "Status"),
    {
      name: "statusLink", label: "Link after the status", widget: "object", collapsed: true, required: false,
      fields: [
        bi("label", "Text", { required: false }),
        { name: "href", label: "Link", widget: "string", required: false },
        { name: "joiner", label: "Joined with", widget: "select", required: false, options: [{ label: "at", value: "at" }, { label: "·", value: "dot" }] },
      ],
    },
    buttons(skytecx ? "Keep this order: the first two are buttons, the rest are text links." : "The first two are shown at the top."),
    {
      name: "groups", label: "Specifications", label_singular: "chapter", widget: "list", required: false, collapsed: true, summary: "{{fields.title.en}}",
      hint: "Drag to reorder. Add a fact only when we have a source for it.",
      fields: [
        bi("title", "Heading"),
        {
          name: "rows", label: "Rows", label_singular: "row", widget: "list", required: false, collapsed: true, summary: "{{fields.label.en}}: {{fields.value.en}}",
          fields: [bi("label", "Name"), bi("value", "Value", { long: true })],
        },
        {
          name: "compare", label: "Side-by-side table", widget: "object", collapsed: true, required: false,
          fields: [
            bi("left", "First column", { required: false }), bi("right", "Second column", { required: false }),
            {
              name: "rows", label: "Rows", label_singular: "row", widget: "list", required: false, collapsed: true, summary: "{{fields.label.en}}",
              fields: [bi("label", "Name"), bi("left", "First column"), bi("right", "Second column")],
            },
          ],
        },
        bi("note", "Note under the rows", { long: true, required: false, collapsed: true }),
      ],
    },
    { name: "metaDescription", label: "Description in Google results", widget: "text" },
  ];
  const product = (id, label) => ({ name: id, label, file: `content/products/${id}.json`, fields: productFields(id === "voicetecx") });

  const HTML_HINT = "Change the words between the tags. <p>…</p> is a paragraph, <h2>…</h2> a heading, <strong>…</strong> bold. Scripts are removed.";
  const postText = (name, label) => ({
    name, label, widget: "object", collapsed: name !== "en", summary: "{{fields.title}}",
    fields: [
      { name: "title", label: "Title", widget: "string" },
      { name: "deck", label: "Summary on the card", widget: "text" },
      { name: "html", label: "Text (HTML)", widget: "text", hint: HTML_HINT },
    ],
  });
  const news = {
    name: "news", label: "News posts", file: "content/news/posts.json",
    fields: [{
      name: "posts", label: "Posts", label_singular: "post", widget: "list", collapsed: true, add_to_top: true,
      summary: "{{fields.date}}  {{fields.en.title}}", hint: "The site sorts posts by date. Write every post in both languages.",
      fields: [
        postText("en", "English"), postText("zh", "繁體中文"),
        { name: "date", label: "Date", widget: "string", hint: "Year-month-day, such as 2026-12-24", pattern: ["^\\d{4}-\\d{2}-\\d{2}$", "Write the date as 2026-12-24"] },
        { name: "category", label: "Section", widget: "select", options: ["Our Stories", "Our Products", "Industry News"], default: "Our Stories" },
        { name: "image", label: "Cover picture", widget: "image", hint: "Wide, 16:9" },
        { name: "imageDark", label: "Cover picture in dark mode", widget: "image", required: false },
        { name: "slug", label: "Web address", widget: "string", hint: "The part after /blog/. Do not change it after publishing: old links would stop working.", pattern: ["^[a-z0-9]+(-[a-z0-9]+)*$", "Small letters, numbers and hyphens only"] },
        { name: "hidden", label: "Hide from the News list", widget: "boolean", default: false, required: false, hint: "The post still opens at its address." },
      ],
    }],
  };

  const collections = [
    { name: "news", label: "News", editor: { preview: false }, files: [news] },
    { name: "pages", label: "Pages", editor: { preview: false }, files: [home] },
    {
      name: "products", label: "Products", editor: { preview: false },
      files: [
        product("tecxmap", "BizMap"), product("voltecx", "Voltecx"), product("voicetecx", "SkyTecx"),
        product("voicetecx-enterprise", "VoiceTecx Enterprise"), product("coretecx", "CoreTecx"),
        // hidden from the site (lib/features.ts)
        product("tecxwork", "TecxWork (hidden)"), product("alphatecx", "AlphaTecx (hidden)"),
      ],
    },
  ];

  const config = (origin) => ({
    load_config_file: false,
    backend: {
      name: "github", repo: "tecxmate/tecxmate", branch: "main", api_root: `${origin}/api/cms/github`, squash_merges: true,
      commit_messages: {
        create: "Edit {{collection}}: {{slug}}", update: "Edit {{collection}}: {{slug}}", delete: "Remove {{collection}}: {{slug}}",
        uploadMedia: "Add picture {{path}}", deleteMedia: "Remove picture {{path}}",
      },
    },
    // Save keeps a draft (a pull request); only Publish changes the live site.
    publish_mode: "editorial_workflow",
    media_folder: "public/uploads", public_folder: "/uploads",
    site_url: "https://www.tecxmate.com", display_url: "https://www.tecxmate.com", logo_url: "",
    collections,
  });

  if (typeof module !== "undefined") module.exports = { config, collections };
  else root.startTecxmateCms = (CMS) => CMS.init({ config: { ...config(location.origin), ...(root.TECXMATE_CMS_TEST || {}) } });
})(typeof window !== "undefined" ? window : globalThis);
