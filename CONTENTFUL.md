# Contentful publishing for the Evermora Help Center

The Help Center is generated as static HTML. Contentful is used only during a
trusted build; browsers never receive a Contentful token and do not query the
Contentful APIs.

## Content model

Create a Contentful content type with ID `helpArticle` and these fields:

| Field | ID | Type | Required | Validation |
| --- | --- | --- | --- | --- |
| Title | `title` | Short text | Yes | 1–120 characters |
| Slug | `slug` | Short text | Yes | Unique; `^[a-z0-9]+(?:-[a-z0-9]+)*$` |
| Category | `category` | Short text | Yes | One of the categories in `src/articles.ts` |
| Summary | `summary` | Long text | Yes | 1–240 characters |
| Body | `body` | Long text | Yes | Separate paragraphs with a blank line |
| Sort order | `sortOrder` | Integer | Yes | 0 or greater |
| Publicly visible | `publiclyVisible` | Boolean | Yes | Must be `true` to enter the public build |

Use `title` as the display field. Do not use the Preview API for production.
Only published entries returned by the Content Delivery API are eligible, and
the build additionally filters for `publiclyVisible=true`.

Changing a published slug changes its public URL. Treat a slug as immutable
after publication unless a redirect is introduced in the application first.

## Build configuration

Configure these encrypted build variables in Cloudflare Workers Builds:

- `CONTENTFUL_SPACE_ID`
- `CONTENTFUL_DELIVERY_TOKEN`
- `CONTENTFUL_REQUIRED=true`

Optional variables:

- `CONTENTFUL_ENVIRONMENT` (defaults to `master`)
- `CONTENTFUL_LOCALE` (defaults to `en-US`)
- `CONTENTFUL_HELP_CONTENT_TYPE` (defaults to `helpArticle`)

When both API variables are absent and `CONTENTFUL_REQUIRED` is not `true`, builds use
`content/fallback-articles.json`. This makes pull-request validation
deterministic and keeps the current six articles available as a migration and
recovery source. Production Workers Builds must set `CONTENTFUL_REQUIRED=true`,
which makes missing Contentful configuration fail closed. If only one API
variable is configured, the build also fails.
If Contentful is configured but unavailable or returns invalid content, the
build fails instead of silently publishing stale fallback content.

## Static output

`npm run build` performs these steps:

1. Fetch and validate published public articles, or load the versioned fallback.
2. Compile the existing client-side search and filtering application.
3. Prerender the Help Center index and every stable article route.
4. Generate `sitemap.xml`.

Static article pages are written to `dist/articles/<slug>/index.html`. The
client application progressively enhances those pages with search, category
filtering, and history navigation.

For Cloudflare Workers Builds, use `npm run build` as the build command and
`npx wrangler deploy` as the deploy command.

## Contentful webhook

Connect the `evermora-help` Worker to its GitHub repository through Cloudflare
Workers Builds. In the Worker dashboard, create a Deploy Hook for the `main`
branch and name it `Contentful published help content`.

In Contentful, create one webhook using that Deploy Hook URL. Use HTTP `POST`
and trigger only these events:

- Entry publish
- Entry unpublish
- Entry delete

Filter the webhook to content type `helpArticle` and to the production
environment. Do not trigger builds for entry saves or autosaves; drafts are not
public and should not create production builds.

Treat the Deploy Hook URL as a secret. Store it only in Contentful’s webhook
configuration and the Cloudflare dashboard—not in this repository.

## Editorial safeguards

- Publish only general product guidance suitable for the public internet.
- Never enter customer records, care records, credentials, tokens, passcodes,
  private keys, or payment-card information.
- Require editorial review before publishing.
- Use Contentful roles so only authorized editors can publish or unpublish.
- Use the checked-in fallback content to recover the site if CMS access is
  intentionally removed.
