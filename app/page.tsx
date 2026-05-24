"use client";

import ListCard from "@/components/ListCard";
import PostCard from "@/components/PostCard";
import ProductCard from "@/components/ProductCard";
import { lists, mockPosts, mockProducts } from "@/lib/mockData";
import Link from "next/link";
import { useMemo, useState } from "react";

export default function HomePage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const categories = useMemo(() => {
    const byCategory = mockProducts.reduce<Record<string, number>>((acc, product) => {
      acc[product.category] = (acc[product.category] ?? 0) + 1;
      return acc;
    }, {});

    return [{ name: "All", count: mockProducts.length, href: "/products" }].concat(
      Object.entries(byCategory).map(([name, count]) => ({
        name,
        count,
        href: `/category/${name.toLowerCase().replace(/\s+/g, "-")}`,
      }))
    );
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setMessage("Thanks for subscribing.");
        setEmail("");
      } else {
        const data = await response.json();
        setMessage(data.error || "Something went wrong.");
      }
    } catch {
      setMessage("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const highlightedItems = mockProducts.filter((item) => item.badge === "Top pick");
  const featuredItems = highlightedItems.length > 0 ? highlightedItems : mockProducts.slice(0, 3);
  const featuredPost = mockPosts[0];

  return (
    <div className="bg-zinc-100 flex flex-col">
      <section className="text-center py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <h1 className="text-5xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl">
          Generic Catalog Starter
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-lg text-zinc-600">
          A clean base you can customize with your own products, categories, lists, and content.
        </p>
        <div className="mt-8 flex justify-center gap-x-4">
          <Link
            href="/products"
            className="inline-block rounded-md bg-zinc-900 px-6 py-3 text-base font-semibold text-white shadow-sm hover:bg-zinc-800"
          >
            View All Items
          </Link>
          <Link
            href="/browse"
            className="inline-block rounded-md bg-zinc-100 px-6 py-3 text-base font-semibold text-zinc-900 shadow-sm hover:bg-zinc-200"
          >
            Browse Categories
          </Link>
        </div>
      </section>

      <section className="bg-white border-b border-zinc-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex gap-3 overflow-x-auto scrollbar-hide py-1 px-1">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={category.href}
                className="flex items-center space-x-2 px-3 py-2 rounded-full text-sm font-medium bg-zinc-200 text-zinc-700 hover:bg-zinc-300 hover:text-zinc-900 whitespace-nowrap"
              >
                <span>{category.name}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-400 text-zinc-900">
                  {category.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-zinc-100 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Keep your audience updated
            </h2>
            <p className="mt-4 text-lg text-zinc-600">
              This newsletter section is optional. Keep it, modify it, or remove it.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="mt-10 max-w-md mx-auto">
            <div className="flex gap-x-4">
              <label htmlFor="email-address" className="sr-only">
                Email address
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="min-w-0 flex-auto rounded-md border-0 bg-white px-3.5 py-2 text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-300 focus:ring-2 focus:ring-inset focus:ring-zinc-900 sm:text-sm sm:leading-6"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                type="submit"
                disabled={loading}
                className="flex-none rounded-md bg-zinc-900 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-zinc-800 disabled:opacity-50"
              >
                {loading ? "Subscribing..." : "Subscribe"}
              </button>
            </div>
            {message && <p className="mt-4 text-center text-zinc-600">{message}</p>}
          </form>
        </div>
      </section>

      <section className="bg-zinc-100 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-zinc-900 mb-10 text-center">Featured Items</h2>
          <p className="mt-6 mb-12 max-w-2xl mx-auto text-lg text-zinc-600 text-center">
            Starter examples to show how cards and detail pages are rendered.
          </p>
          <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8 justify-items-center">
            {featuredItems.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-zinc-100 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-zinc-900 mb-10 text-center">Collections</h2>
          <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8 justify-items-center">
            {lists.map((list) => (
              <ListCard key={list.name} list={list} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-baseline mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900">From the Blog</h2>
            <Link href="/blog" className="text-sm font-semibold text-zinc-600 hover:text-zinc-900">
              Read all posts &rarr;
            </Link>
          </div>
          {featuredPost ? (
            <div className="max-w-lg mx-auto">
              <PostCard post={featuredPost} />
            </div>
          ) : (
            <p className="text-center text-zinc-500">No posts yet.</p>
          )}
        </div>
      </section>

      <section className="bg-white border-t border-zinc-200">
        <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-2xl font-semibold text-zinc-900">Setup Checklist</h3>
          <p className="mt-3 text-zinc-600">
            Replace data in <code>lib/mockData.ts</code>, update metadata in <code>app/layout.tsx</code>, and adjust mail settings in API routes.
          </p>
        </div>
      </section>
    </div>
  );
}
