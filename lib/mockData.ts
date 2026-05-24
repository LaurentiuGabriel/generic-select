import { HeaderLink, List, Post, Product, Section } from "./types";

export const sections: Section[] = [
  {
    name: "Category One",
    description: "Describe this category and the kind of entries it should include.",
    imageUrl: "/next.svg",
    link: "/category/category-one",
  },
  {
    name: "Category Two",
    description: "Use this card to highlight another area of your catalog.",
    imageUrl: "/globe.svg",
    link: "/category/category-two",
  },
  {
    name: "Category Three",
    description: "Keep category names and slugs aligned for easier maintenance.",
    imageUrl: "/window.svg",
    link: "/category/category-three",
  },
];

export const lists: List[] = [
  {
    name: "Starter Collection",
    description: "A sample collection to show how list pages are rendered.",
    url: "/lists/starter-collection",
    pictureUrl: "/file.svg",
    slug: "starter-collection",
  },
  {
    name: "Editor Picks",
    description: "Another sample list for grouping related entries.",
    url: "/lists/editor-picks",
    pictureUrl: "/vercel.svg",
    slug: "editor-picks",
  },
];

export const HeaderLinks: HeaderLink[] = ["Browse", "Products", "About", "Blog", "Contact"];

export const mockProducts: Product[] = [
  {
    id: "template-1",
    name: "Sample Item One",
    description: "Replace with a concise summary of the item.",
    imageUrl: "/next.svg",
    link: "https://example.com/item-one",
    category: "Category One",
    longDescription:
      "This is placeholder copy for your first item. Update it with real details, value proposition, and context for your audience.",
    price: "99",
    slug: "sample-item-one",
    badge: "Top pick",
    list: ["Starter Collection"],
  },
  {
    id: "template-2",
    name: "Sample Item Two",
    description: "Use this record as a template for additional entries.",
    imageUrl: "/globe.svg",
    link: "https://example.com/item-two",
    category: "Category Two",
    longDescription:
      "Add clear, useful details here. This starter content is intentionally generic so you can quickly tailor the project to your own niche.",
    price: "149",
    slug: "sample-item-two",
    badge: "Best value",
    list: ["Editor Picks"],
  },
  {
    id: "template-3",
    name: "Sample Item Three",
    description: "A third example item to keep the grid populated.",
    imageUrl: "/window.svg",
    link: "https://example.com/item-three",
    category: "Category Three",
    longDescription:
      "You can remove this entry or duplicate it to scale your catalog. Keep slug values unique and URL-friendly.",
    price: "79",
    slug: "sample-item-three",
    badge: "new",
  },
];

export const mockPosts: Post[] = [
  {
    slug: "welcome-to-your-template",
    title: "Welcome to Your Template",
    date: "2026-01-01",
    coverImage: "/vercel.svg",
    excerpt: "A quick guide for replacing sample data with your own content.",
    content:
      "This starter post exists so the blog section renders out of the box. Replace this with your own writing or delete it if you do not need a blog.",
  },
];
