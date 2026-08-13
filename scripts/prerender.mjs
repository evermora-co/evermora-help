import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const distDirectory = path.join(repositoryRoot, "dist");
const articles = JSON.parse(
  await fs.readFile(
    path.join(
      repositoryRoot,
      "src/generated/articles.json",
    ),
    "utf8",
  ),
);
const viteDocument = await fs.readFile(
  path.join(distDirectory, "index.html"),
  "utf8",
);

await fs.writeFile(
  path.join(distDirectory, "index.html"),
  createDocument({
    title: "Evermora Help Center",
    description:
      "Public guidance for Evermora sign-in, applications, privacy, and support.",
    canonicalPath: "/",
    content: renderPage(renderArticleList(articles)),
  }),
  "utf8",
);

for (const article of articles) {
  const articleDirectory = path.join(
    distDirectory,
    "articles",
    article.slug,
  );
  await fs.mkdir(articleDirectory, { recursive: true });
  await fs.writeFile(
    path.join(articleDirectory, "index.html"),
    createDocument({
      title: `${article.title} | Evermora Help Center`,
      description: article.summary,
      canonicalPath: `/articles/${article.slug}`,
      content: renderPage(renderArticle(article)),
    }),
    "utf8",
  );
}

await fs.writeFile(
  path.join(distDirectory, "sitemap.xml"),
  renderSitemap(articles),
  "utf8",
);

console.log(
  `Prerendered the Help Center index and ${articles.length} article pages.`,
);

function createDocument({
  title,
  description,
  canonicalPath,
  content,
}) {
  const canonicalUrl =
    `https://help.evermora.co${canonicalPath}`;
  return viteDocument
    .replace(
      /<title>[^<]*<\/title>/u,
      `<title>${escapeHtml(title)}</title>`,
    )
    .replace(
      /<meta name="description" content="[^"]*"\s*\/?>/u,
      `<meta name="description" content="${escapeAttribute(description)}" />`,
    )
    .replace(
      "</head>",
      `<link rel="canonical" href="${escapeAttribute(canonicalUrl)}" />\n  </head>`,
    )
    .replace(
      '<div id="app"></div>',
      `<div id="app">${content}</div>`,
    );
}

function renderPage(region) {
  return `
    <div class="help-shell">
      ${renderHeader()}
      <main>
        ${renderHero()}
        <div class="content-layout">
          ${renderTopicNavigation()}
          <section class="article-region">${region}</section>
        </div>
      </main>
      ${renderFooter()}
    </div>`;
}

function renderHeader() {
  return `<header class="site-header">
    <a class="brand" href="/" aria-label="Evermora Help home">
      <span><strong class="brand-word">Evermora<sup>®</sup></strong><small>Help Center</small></span>
    </a>
    <nav aria-label="Related Evermora sites">
      <a href="https://evermora.one">Evermora Portal</a>
      <a href="https://evermora.co">About Evermora</a>
    </nav>
  </header>`;
}

function renderHero() {
  return `<section class="hero">
    <p class="eyebrow">Knowledge base and support</p>
    <h1>How can we help?</h1>
    <p>Find guidance for signing in, using Evermora applications, and protecting private information.</p>
    <label class="search-box">
      <span class="sr-only">Search help articles</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m16 16 5 5"></path></svg>
      <input id="search" type="search" placeholder="Search passkeys, portal, kiosk…" autocomplete="off" />
    </label>
    <svg class="hero-botanical" viewBox="0 0 180 250" aria-hidden="true">
      <path class="botanical-stem" d="M91 250c1-80 4-145 38-214" />
      <path class="botanical-leaf" d="M102 180c-31-13-51-35-60-65 32 3 52 24 60 65Z" />
      <path class="botanical-leaf" d="M109 143c28-10 47-28 57-55-30 1-49 20-57 55Z" />
      <path class="botanical-leaf" d="M116 103c-17-23-21-47-13-72 23 18 27 42 13 72Z" />
      <path class="botanical-leaf" d="M126 70c18-9 31-23 38-42-21 1-34 15-38 42Z" />
    </svg>
  </section>`;
}

function renderTopicNavigation() {
  return `<aside class="topic-navigation">
    <h2>Topics</h2>
    <div id="categories" role="list" aria-label="Help topics"></div>
    <section class="support-card">
      <p class="eyebrow">Need more help?</p>
      <h2>Contact Evermora Support</h2>
      <p>Send a general description of the issue. Do not include health or care information, passcodes, tokens, or private keys in ordinary email.</p>
      <a href="mailto:support@evermora.co">Email support <span aria-hidden="true">→</span></a>
    </section>
  </aside>`;
}

function renderArticleList(items) {
  return `<div id="articleList">
    <div class="section-heading">
      <div><p class="eyebrow">All topics</p><h2>Help articles</h2></div>
      <span>${items.length} ${items.length === 1 ? "article" : "articles"}</span>
    </div>
    <div class="article-grid">${items
      .map(
        (article) => `<article class="article-card">
          <p class="card-category">${escapeHtml(article.category)}</p>
          <h3>${escapeHtml(article.title)}</h3>
          <p>${escapeHtml(article.summary)}</p>
          <a href="/articles/${encodeURIComponent(article.slug)}" data-article="${escapeAttribute(article.slug)}">Read article <span aria-hidden="true">→</span></a>
        </article>`,
      )
      .join("")}</div>
  </div><article id="articleDetail" class="article-detail" hidden></article>`;
}

function renderArticle(article) {
  return `<div id="articleList" hidden></div>
    <article id="articleDetail" class="article-detail">
      <a class="back-button" href="/"><span aria-hidden="true">←</span> All help articles</a>
      <p class="eyebrow">${escapeHtml(article.category)}</p>
      <h1>${escapeHtml(article.title)}</h1>
      <p class="article-summary">${escapeHtml(article.summary)}</p>
      <div class="article-content">${article.content
        .map(
          (paragraph) => `<p>${escapeHtml(paragraph)}</p>`,
        )
        .join("")}</div>
      <aside class="article-support-note">
        <h2>Was this not enough?</h2>
        <p>Contact support with a general description and any Evermora request identifier. Do not send sensitive care or authentication information by email.</p>
        <a href="mailto:support@evermora.co">Contact support</a>
      </aside>
    </article>`;
}

function renderFooter() {
  return `<footer>
    <span>© ${new Date().getUTCFullYear()} Evermora</span>
    <nav aria-label="Legal">
      <a href="https://evermora.co/privacy.html">Privacy</a>
      <a href="https://evermora.co/terms.html">Terms</a>
      <a href="https://evermora.one">Portal</a>
    </nav>
  </footer>`;
}

function renderSitemap(items) {
  const urls = [
    "https://help.evermora.co/",
    ...items.map(
      (article) =>
        `https://help.evermora.co/articles/${encodeURIComponent(article.slug)}`,
    ),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
}

function escapeAttribute(value) {
  return escapeHtml(value).replaceAll("`", "&#096;");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
