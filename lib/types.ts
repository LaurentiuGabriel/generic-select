export type Category = string;

export type HeaderLink =
 | "Browse"
 | "Products"
 | "About"
 | "Blog"
 | "Contact";

export interface Product {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  link: string;
  category: Category;
  longDescription: string;
  price: string;
  slug: string;
  badge?: string;
  list?: string[];
}

export interface List {
  name: string;
  description: string;
  url: string;
  pictureUrl: string;
  slug: string;
}

export interface Section {
  name: string;
  imageUrl: string;
  link: string;
  description: string;
}

export interface Post {
  slug: string;
  title: string;
  date: string;
  coverImage: string;
  excerpt: string;
  content: string;
}
