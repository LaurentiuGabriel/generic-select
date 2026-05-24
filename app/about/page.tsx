
"use client";

import { useState } from "react";

export default function AboutPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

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
        setMessage("Thank you for subscribing!");
        setEmail("");
      } else {
        const data = await response.json();
        setMessage(data.error || "Something went wrong.");
      }
    } catch (error) {
      setMessage("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white flex flex-col">
      {/* Hero Section */}
      <section className="text-center py-20 px-4 sm:px-6 lg:px-8 bg-zinc-50">
        <h1 className="text-5xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl">
          About This Template
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-lg text-zinc-600">
          This project is intentionally generic so you can adapt it to your own brand and niche.
        </p>
      </section>

      {/* Our Mission */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 text-center mb-12">
            Mission
          </h2>
          <div className="prose prose-lg text-zinc-600 mx-auto">
            <p>
              Use this page to tell visitors who you are, what you curate, and how your selection process works.
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter Subscription */}
      <section className="bg-zinc-100 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Subscribe to the Newsletter
            </h2>
            <p className="mt-4 text-lg text-zinc-600">
              Keep this section if you plan to send updates to your audience.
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
                className="flex-none rounded-md bg-zinc-900 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-50"
              >
                {loading ? "Subscribing..." : "Subscribe"}
              </button>
            </div>
            {message && <p className="mt-4 text-center text-zinc-600">{message}</p>}
          </form>
        </div>
      </section>
    </div>
  );
}
