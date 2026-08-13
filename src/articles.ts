import generatedArticles from "./generated/articles.json";

export const helpCategories = [
  "Getting started",
  "Sign-in and passkeys",
  "Evermora Portal",
  "Admin Dashboard",
  "Program Kiosk",
  "Privacy and security",
] as const;

export type HelpCategory =
  (typeof helpCategories)[number];

export interface HelpArticle {
  slug: string;
  category: HelpCategory;
  title: string;
  summary: string;
  content: string[];
  sortOrder: number;
}

export const articles =
  generatedArticles as HelpArticle[];
