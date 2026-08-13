import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const fallbackPath = path.join(
  repositoryRoot,
  "content/fallback-articles.json",
);
const outputPath = path.join(
  repositoryRoot,
  "src/generated/articles.json",
);

const categories = new Set([
  "Getting started",
  "Sign-in and passkeys",
  "Evermora Portal",
  "Admin Dashboard",
  "Program Kiosk",
  "Privacy and security",
]);

const spaceId = process.env.CONTENTFUL_SPACE_ID?.trim();
const deliveryToken =
  process.env.CONTENTFUL_DELIVERY_TOKEN?.trim();
const environment =
  process.env.CONTENTFUL_ENVIRONMENT?.trim() || "master";
const locale =
  process.env.CONTENTFUL_LOCALE?.trim() || "en-US";
const contentType =
  process.env.CONTENTFUL_HELP_CONTENT_TYPE?.trim() ||
  "helpArticle";
const contentfulRequired =
  process.env.CONTENTFUL_REQUIRED === "true";

let articles;

if (!spaceId && !deliveryToken) {
  if (contentfulRequired) {
    throw new Error(
      "Contentful is required for this build, but its delivery configuration is missing.",
    );
  }
  articles = JSON.parse(
    await fs.readFile(fallbackPath, "utf8"),
  );
  console.log(
    "Contentful is not configured; using versioned fallback articles.",
  );
} else {
  if (!spaceId || !deliveryToken) {
    throw new Error(
      "CONTENTFUL_SPACE_ID and CONTENTFUL_DELIVERY_TOKEN must be configured together.",
    );
  }

  articles = await fetchPublishedArticles({
    spaceId,
    deliveryToken,
    environment,
    locale,
    contentType,
  });
  console.log(
    `Loaded ${articles.length} published public articles from Contentful.`,
  );
}

validateArticles(articles);
articles.sort(
  (left, right) =>
    left.sortOrder - right.sortOrder ||
    left.title.localeCompare(right.title),
);

await fs.mkdir(path.dirname(outputPath), {
  recursive: true,
});
await fs.writeFile(
  outputPath,
  JSON.stringify(articles, null, 2) + "\n",
  "utf8",
);

async function fetchPublishedArticles(configuration) {
  const url = new URL(
    `https://cdn.contentful.com/spaces/${encodeURIComponent(configuration.spaceId)}/environments/${encodeURIComponent(configuration.environment)}/entries`,
  );
  url.searchParams.set(
    "content_type",
    configuration.contentType,
  );
  url.searchParams.set("locale", configuration.locale);
  url.searchParams.set("limit", "1000");
  url.searchParams.set("fields.publiclyVisible", "true");

  const response = await fetch(url, {
    headers: {
      authorization:
        `Bearer ${configuration.deliveryToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Contentful delivery failed with HTTP ${response.status}.`,
    );
  }

  const document = await response.json();

  if (!Array.isArray(document.items)) {
    throw new Error(
      "Contentful returned an invalid entries response.",
    );
  }

  if (document.total > document.items.length) {
    throw new Error(
      "The Help Center has more than 1,000 entries; pagination must be added before publishing more content.",
    );
  }

  return document.items.map((entry) => {
    const fields = entry.fields ?? {};
    const body = requireString(fields.body, "body");

    return {
      slug: requireString(fields.slug, "slug"),
      category: requireString(
        fields.category,
        "category",
      ),
      title: requireString(fields.title, "title"),
      summary: requireString(
        fields.summary,
        "summary",
      ),
      content: body
        .split(/\n\s*\n/u)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
      sortOrder: requireInteger(
        fields.sortOrder,
        "sortOrder",
      ),
    };
  });
}

function validateArticles(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(
      "At least one published public help article is required.",
    );
  }

  const slugs = new Set();

  for (const article of value) {
    if (!article || typeof article !== "object") {
      throw new Error("Every help article must be an object.");
    }

    const slug = requireString(article.slug, "slug");
    const category = requireString(
      article.category,
      "category",
    );
    requireString(article.title, "title");
    requireString(article.summary, "summary");
    requireInteger(article.sortOrder, "sortOrder");

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(slug)) {
      throw new Error(
        `Help article slug is not canonical: ${slug}`,
      );
    }

    if (slugs.has(slug)) {
      throw new Error(`Duplicate help article slug: ${slug}`);
    }
    slugs.add(slug);

    if (!categories.has(category)) {
      throw new Error(
        `Unsupported help article category: ${category}`,
      );
    }

    if (
      !Array.isArray(article.content) ||
      article.content.length === 0 ||
      article.content.some(
        (paragraph) =>
          typeof paragraph !== "string" ||
          !paragraph.trim(),
      )
    ) {
      throw new Error(
        `Help article ${slug} requires non-empty paragraphs.`,
      );
    }

    const searchableText = JSON.stringify(article);
    if (
      /person-demo-|account-demo-|program-grandview|Maria Johnson|Sarah Nguyen/iu.test(
        searchableText,
      )
    ) {
      throw new Error(
        `Help article ${slug} contains customer-specific or fixture data.`,
      );
    }
  }
}

function requireString(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(
      `Help article field ${field} must be a non-empty string.`,
    );
  }
  return value.trim();
}

function requireInteger(value, field) {
  if (!Number.isInteger(value)) {
    throw new Error(
      `Help article field ${field} must be an integer.`,
    );
  }
  return value;
}
