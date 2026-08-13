import {
  articles,
  type HelpArticle,
} from "./articles";
import "./style.css";

const categories = [
  "All topics",
  ...new Set(
    articles.map(
      (article) => article.category,
    ),
  ),
];

const root =
  document.querySelector<HTMLDivElement>(
    "#app",
  );

if (!root) {
  throw new Error(
    "The help application root is missing.",
  );
}

root.innerHTML = `
  <div class="help-shell">
    <header class="site-header">
      <a
        class="brand"
        href="/"
        aria-label="Evermora Help home"
      >
        <span>
          <strong class="brand-word">
            Evermora<sup>®</sup>
          </strong>
          <small>Help Center</small>
        </span>
      </a>

      <nav aria-label="Related Evermora sites">
        <a href="https://evermora.one">
          Evermora Portal
        </a>
        <a href="https://evermora.co">
          About Evermora
        </a>
      </nav>
    </header>

    <main>
      <section class="hero">
        <p class="eyebrow">
          Knowledge base and support
        </p>
        <h1>How can we help?</h1>
        <p>
          Find guidance for signing in, using
          Evermora applications, and protecting
          private information.
        </p>

        <label class="search-box">
          <span class="sr-only">
            Search help articles
          </span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7"></circle>
            <path d="m16 16 5 5"></path>
          </svg>
          <input
            id="search"
            type="search"
            placeholder="Search passkeys, portal, kiosk…"
            autocomplete="off"
          />
        </label>

        <svg
          class="hero-botanical"
          viewBox="0 0 180 250"
          aria-hidden="true"
        >
          <path
            class="botanical-stem"
            d="M91 250c1-80 4-145 38-214"
          />
          <path
            class="botanical-leaf"
            d="M102 180c-31-13-51-35-60-65 32 3 52 24 60 65Z"
          />
          <path
            class="botanical-leaf"
            d="M109 143c28-10 47-28 57-55-30 1-49 20-57 55Z"
          />
          <path
            class="botanical-leaf"
            d="M116 103c-17-23-21-47-13-72 23 18 27 42 13 72Z"
          />
          <path
            class="botanical-leaf"
            d="M126 70c18-9 31-23 38-42-21 1-34 15-38 42Z"
          />
        </svg>
      </section>

      <div class="content-layout">
        <aside class="topic-navigation">
          <h2>Topics</h2>
          <div
            id="categories"
            role="list"
            aria-label="Help topics"
          ></div>

          <section class="support-card">
            <p class="eyebrow">
              Need more help?
            </p>
            <h2>Contact Evermora Support</h2>
            <p>
              Send a general description of the
              issue. Do not include health or care
              information, passcodes, tokens, or
              private keys in ordinary email.
            </p>
            <a href="mailto:support@evermora.co">
              Email support
              <span aria-hidden="true">→</span>
            </a>
          </section>
        </aside>

        <section
          class="article-region"
          aria-live="polite"
        >
          <div id="articleList"></div>
          <article
            id="articleDetail"
            class="article-detail"
            hidden
          ></article>
        </section>
      </div>
    </main>

    <footer>
      <span>
        © ${new Date().getFullYear()} Evermora
      </span>
      <nav aria-label="Legal">
        <a href="https://evermora.co/privacy.html">
          Privacy
        </a>
        <a href="https://evermora.co/terms.html">
          Terms
        </a>
        <a href="https://evermora.one">
          Portal
        </a>
      </nav>
    </footer>
  </div>
`;

const search =
  document.querySelector<HTMLInputElement>(
    "#search",
  );
const categoryRoot =
  document.querySelector<HTMLDivElement>(
    "#categories",
  );
const articleList =
  document.querySelector<HTMLDivElement>(
    "#articleList",
  );
const articleDetail =
  document.querySelector<HTMLElement>(
    "#articleDetail",
  );

if (
  !search ||
  !categoryRoot ||
  !articleList ||
  !articleDetail
) {
  throw new Error(
    "The help interface could not be initialized.",
  );
}

let selectedCategory = "All topics";

renderCategories();
route();

search!.addEventListener(
  "input",
  () => renderArticles(),
);

window.addEventListener(
  "popstate",
  route,
);

function renderCategories(): void {
  categoryRoot!.innerHTML =
    categories
      .map(
        (category) => `
          <button
            type="button"
            data-category="${escapeHtml(category)}"
            class="${
              category === selectedCategory
                ? "active"
                : ""
            }"
            role="listitem"
          >
            ${escapeHtml(category)}
          </button>
        `,
      )
      .join("");

  categoryRoot!
    .querySelectorAll<HTMLButtonElement>(
      "[data-category]",
    )
    .forEach((button) => {
      button.addEventListener(
        "click",
        () => {
          selectedCategory =
            button.dataset.category ??
            "All topics";

          renderCategories();
          showList();
          renderArticles();
        },
      );
    });
}

function renderArticles(): void {
  const query =
    search!.value.trim().toLowerCase();

  const matches = articles.filter(
    (article) => {
      const categoryMatches =
        selectedCategory === "All topics" ||
        article.category ===
          selectedCategory;

      const searchText = [
        article.title,
        article.summary,
        article.category,
        ...article.content,
      ]
        .join(" ")
        .toLowerCase();

      return (
        categoryMatches &&
        (!query ||
          searchText.includes(query))
      );
    },
  );

  articleList!.innerHTML = `
    <div class="section-heading">
      <div>
        <p class="eyebrow">
          ${escapeHtml(selectedCategory)}
        </p>
        <h2>
          ${
            query
              ? "Search results"
              : "Help articles"
          }
        </h2>
      </div>
      <span>
        ${matches.length}
        ${matches.length === 1
          ? "article"
          : "articles"}
      </span>
    </div>

    <div class="article-grid">
      ${
        matches.length
          ? matches
              .map(renderArticleCard)
              .join("")
          : `
            <div class="empty-state">
              <h3>No articles found</h3>
              <p>
                Try a different search term or
                choose another topic.
              </p>
            </div>
          `
      }
    </div>
  `;

  articleList!
    .querySelectorAll<HTMLAnchorElement>(
      "[data-article]",
    )
    .forEach((link) => {
      link.addEventListener(
        "click",
        (event) => {
          event.preventDefault();

          const slug =
            link.dataset.article;

          if (slug) {
            navigateToArticle(slug);
          }
        },
      );
    });
}

function renderArticleCard(
  article: HelpArticle,
): string {
  return `
    <article class="article-card">
      <p class="card-category">
        ${escapeHtml(article.category)}
      </p>
      <h3>${escapeHtml(article.title)}</h3>
      <p>${escapeHtml(article.summary)}</p>
      <a
        href="/articles/${encodeURIComponent(
          article.slug,
        )}"
        data-article="${escapeHtml(
          article.slug,
        )}"
      >
        Read article
        <span aria-hidden="true">→</span>
      </a>
    </article>
  `;
}

function navigateToArticle(
  slug: string,
): void {
  window.history.pushState(
    {},
    "",
    "/articles/" +
      encodeURIComponent(slug),
  );

  route();
}

function route(): void {
  const match =
    window.location.pathname.match(
      /^\/articles\/([^/]+)\/?$/,
    );

  if (!match) {
    showList();
    renderArticles();
    return;
  }

  let slug: string;

  try {
    slug = decodeURIComponent(match[1] ?? "");
  } catch {
    showNotFound();
    return;
  }

  const article = articles.find(
    (candidate) =>
      candidate.slug === slug,
  );

  if (!article) {
    showNotFound();
    return;
  }

  showArticle(article);
}

function showList(): void {
  articleDetail!.hidden = true;
  articleList!.hidden = false;
}

function showArticle(
  article: HelpArticle,
): void {
  articleList!.hidden = true;
  articleDetail!.hidden = false;

  articleDetail!.innerHTML = `
    <button
      class="back-button"
      type="button"
      id="backToArticles"
    >
      <span aria-hidden="true">←</span>
      All help articles
    </button>

    <p class="eyebrow">
      ${escapeHtml(article.category)}
    </p>
    <h1>${escapeHtml(article.title)}</h1>
    <p class="article-summary">
      ${escapeHtml(article.summary)}
    </p>

    <div class="article-content">
      ${article.content
        .map(
          (paragraph) =>
            `<p>${escapeHtml(paragraph)}</p>`,
        )
        .join("")}
    </div>

    <aside class="article-support-note">
      <h2>Was this not enough?</h2>
      <p>
        Contact support with a general
        description and any Evermora request
        identifier. Do not send sensitive care
        or authentication information by email.
      </p>
      <a href="mailto:support@evermora.co">
        Contact support
      </a>
    </aside>
  `;

  document
    .querySelector<HTMLButtonElement>(
      "#backToArticles",
    )
    ?.addEventListener(
      "click",
      () => {
        window.history.pushState(
          {},
          "",
          "/",
        );
        route();
      },
    );

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

function showNotFound(): void {
  articleList!.hidden = true;
  articleDetail!.hidden = false;

  articleDetail!.innerHTML = `
    <button
      class="back-button"
      type="button"
      id="backToArticles"
    >
      <span aria-hidden="true">←</span>
      All help articles
    </button>
    <p class="eyebrow">Help Center</p>
    <h1>Article not found</h1>
    <p class="article-summary">
      This help article may have moved or
      may no longer be available.
    </p>
  `;

  document
    .querySelector<HTMLButtonElement>(
      "#backToArticles",
    )
    ?.addEventListener(
      "click",
      () => {
        window.history.pushState(
          {},
          "",
          "/",
        );
        route();
      },
    );
}

function escapeHtml(
  value: string,
): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
