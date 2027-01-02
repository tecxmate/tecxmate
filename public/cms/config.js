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
    { name: "metaDescription", label: "Description in Google results, English", widget: "text" },
    { name: "metaDescriptionZh", label: "Description in Google results, 繁體中文", widget: "text", required: false, hint: "80 characters or fewer. The opening sentence is used when empty." },
  ];
  const product = (id, label) => ({ name: id, label, file: `content/products/${id}.json`, fields: productFields(id === "voicetecx") });

  // One post, laid out like a WordPress post: title, text, summary, then the details of the cover and of search results.
  const TEXT_BUTTONS = ["bold", "italic", "link", "heading-two", "heading-three", "quote", "bulleted-list", "numbered-list"];
  const postText = (name, label) => ({
    name, label, widget: "object", collapsed: name !== "en", summary: "{{fields.title}}",
    fields: [
      { name: "title", label: "Title", widget: "string" },
      { name: "body", label: "Text", widget: "markdown", modes: ["rich_text"], buttons: TEXT_BUTTONS, editor_components: ["image", "pair"], hint: "The + button adds a picture with its caption, or two pictures side by side." },
      { name: "deck", label: "Summary", widget: "text", hint: "Shown on the card in the Blogs list." },
      { name: "image", label: `Cover picture for ${label}`, widget: "image", required: false, hint: "Only when the cover has words in it. The shared cover picture below is used when empty." },
      { name: "imageDark", label: `Cover picture for ${label}, dark mode`, widget: "image", required: false },
      { name: "imageCaption", label: "Caption under the cover picture", widget: "string", required: false },
      { name: "imageAlt", label: "What the cover picture shows", widget: "string", required: false, hint: "Read aloud to people who cannot see it. The title is used when empty." },
      { name: "seoTitle", label: "Title in Google results", widget: "string", required: false, hint: "The post's title is used when empty." },
      { name: "seoDescription", label: "Description in Google results", widget: "text", required: false, hint: name === "zh" ? "80 characters or fewer. The summary is used when empty." : "About 150 letters. The summary is used when empty." },
    ],
  });
  const news = {
    name: "news", label: "Blogs", label_singular: "post", folder: "content/news", create: true,
    // deleting would write to the live branch directly; a post is taken off the list with "Hide" instead
    delete: false,
    extension: "json", format: "json", identifier_field: "slug", slug: "{{fields.slug}}",
    summary: "{{date}}  {{en.title}}", sortable_fields: [{ field: "date", label: "Date", default_sort: "desc" }],
    description: "Every post, in English and Chinese. Save keeps a draft; Publish puts it on the site.",
    editor: { preview: true },
    fields: [
      postText("en", "English"), postText("zh", "繁體中文"),
      { name: "image", label: "Cover picture", widget: "image", hint: "Wide, 16:9" },
      { name: "imageDark", label: "Cover picture in dark mode", widget: "image", required: false },
      { name: "category", label: "Category", widget: "select", options: ["Our Stories", "Our Products", "Case Studies", "AI Guides", "Industry News"], default: "Our Stories" },
      { name: "date", label: "Date", widget: "datetime", default: "{{now}}", format: "YYYY-MM-DD", date_format: "YYYY-MM-DD", time_format: false },
      {
        name: "author", label: "Author", widget: "object", collapsed: true, summary: "{{fields.en}}", required: false,
        fields: [
          { name: "en", label: "English", widget: "string", default: "Nikolas Doan", required: false },
          { name: "zh", label: "繁體中文", widget: "string", default: "段皇方", required: false },
        ],
      },
      { name: "slug", label: "Web address", widget: "string", hint: "The part after /blog/, such as tecxmate-joins-claude-startups. Keep it after publishing: old links would stop working.", pattern: ["^[a-z0-9]+(-[a-z0-9]+)*$", "Small letters, numbers and hyphens only"] },
      { name: "hidden", label: "Hide from the Blogs list", widget: "boolean", default: false, required: false, hint: "The post still opens at its address." },
      { name: "home", label: "Keep on the home page", widget: "boolean", default: false, required: false, hint: "Our Stories shows three posts: the kept ones, then the newest." },
      { name: "order", label: "Order among posts of the same day", widget: "number", value_type: "int", min: 1, required: false, hint: "1 comes first." },
    ],
  };

  // TECXMATE Learn (docs/LEARN_FORMAT.md): one entry per lesson or recipe
  const learnText = (name, label, opt = {}) => ({
    name, label, widget: "object", collapsed: opt.collapsed ?? true, required: false, ...(opt.hint ? { hint: opt.hint } : {}),
    fields: [["en", "English"], ["zh", "繁體中文"]].map(([n, l]) => ({
      name: n, label: l, widget: "markdown", modes: ["rich_text"], buttons: [...TEXT_BUTTONS, "code"], editor_components: ["image", "code-block"], required: false,
    })),
  });
  const learn = {
    name: "learn", label: "Learn", label_singular: "lesson", folder: "content/learn/lessons", create: true, delete: false,
    extension: "json", format: "json", identifier_field: "slug", slug: "{{fields.slug}}", summary: "{{title.en}}", sortable_fields: ["slug", "checkedOn"],
    view_filters: [{ label: "Drafts", field: "draft", pattern: true }, { label: "Public", field: "draft", pattern: false }],
    description: "Lessons and recipes. A new one shows on the site after you also add it to the Learn menu.",
    editor: { preview: true },
    fields: [
      { name: "draft", label: "Draft: keep it off the public site", widget: "boolean", default: true, required: false },
      bi("title", "Title"), bi("summary", "Summary", { long: true, hint: "One sentence, for the lesson list and search results." }),
      bi("who", "Who it is for (recipes)", { required: false, collapsed: true }),
      learnText("needs", "What the reader needs (recipes)"),
      learnText("body", "Lesson text, or the steps of a recipe", { collapsed: false }),
      learnText("tryIt", "Prompt or example to copy", { collapsed: false, hint: "Put the prompt in a code block, so it gets a Copy button." }),
      learnText("result", "A good result (recipes)"),
      learnText("mistake", "Common mistake"),
      { name: "sample", label: "Sample file to download", widget: "file", required: false, media_folder: "/public/learn/samples", public_folder: "/learn/samples", hint: "Made-up data only." },
      { name: "basics", label: "Basics it uses (recipes)", widget: "relation", collection: "learn", multiple: true, required: false, value_field: "slug", search_fields: ["title.en", "title.zh"], display_fields: ["title.en"] },
      {
        name: "sources", label: "Sources", label_singular: "source", widget: "list", collapsed: true, required: false, summary: "{{fields.url}}",
        fields: [{ name: "url", label: "Address", widget: "string" }, { name: "note", label: "What it supports", widget: "string", required: false }],
      },
      {
        name: "seo", label: "Google results", widget: "object", collapsed: true, required: false,
        fields: [
          bi("title", "Title", { required: false, hint: "The lesson's title is used when empty." }),
          bi("description", "Description", { long: true, required: false, hint: "The summary is used when empty." }),
          {
            name: "queries", label: "Searches this page answers", widget: "object", collapsed: true, required: false, hint: "Notes for the writer, never shown on the page.",
            fields: [{ name: "en", label: "English", widget: "list", required: false }, { name: "zh", label: "繁體中文", widget: "list", required: false }],
          },
        ],
      },
      { name: "checkedOn", label: "Facts last checked on", widget: "datetime", default: "{{now}}", format: "YYYY-MM-DD", date_format: "YYYY-MM-DD", time_format: false },
      { name: "track", label: "Job (recipes)", widget: "string", required: false, hint: "The menu section's id, such as sales or owners. Leave empty for a Basics lesson." },
      { name: "slug", label: "Web address", widget: "string", hint: "The part after /learn/. Keep it after publishing: old links would stop working.", pattern: ["^[a-z0-9]+(-[a-z0-9]+)*$", "Small letters, numbers and hyphens only"] },
      hidden("level"),
    ],
  };
  const learnMenu = {
    name: "curriculum", label: "Learn menu", file: "content/learn/curriculum.json",
    fields: [{
      name: "tracks", label: "Sections", label_singular: "section", widget: "list", collapsed: true, summary: "{{fields.title.en}}", hint: "Drag to reorder.",
      fields: [
        bi("title", "Title"), bi("audience", "Line under the title"),
        { name: "lessons", label: "Lessons in order", widget: "relation", collection: "learn", multiple: true, required: false, value_field: "slug", search_fields: ["title.en", "title.zh"], display_fields: ["title.en"] },
        { name: "id", label: "Id", widget: "string", pattern: ["^[a-z0-9-]+$", "Small letters, numbers and hyphens only"] },
      ],
    }],
  };

  const collections = [
    news,
    learn,
    { name: "pages", label: "Pages", editor: { preview: true }, files: [home, learnMenu] },
    {
      name: "products", label: "Products", editor: { preview: true },
      files: [
        product("voicetecx", "VoiceTecx"), product("voicetecx-enterprise", "VoiceTecx Enterprise"), product("tecxmap", "BizMap"),
        product("voltecx", "Voltecx"), product("coretecx", "CoreTecx"), product("robotecx", "RoboTecx"),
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
  else root.startTecxmateCms = (CMS) => {
    root.registerTecxmatePreview(CMS, collections);
    CMS.init({ config: { ...config(location.origin), ...(root.TECXMATE_CMS_TEST || {}) } });
  };
})(typeof window !== "undefined" ? window : globalThis);
