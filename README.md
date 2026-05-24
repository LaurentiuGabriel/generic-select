# Generic Catalog Starter

A generic Next.js starter for building curated catalogs, product directories, or resource collections.

## What changed

- Domain-specific product and category data replaced with neutral sample content
- Brand-specific copy and metadata replaced with template defaults
- Hotels-specific pages/components removed
- Contact/newsletter API routes parameterized with environment variables
- Blog content replaced with a generic starter post

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Customize

1. Replace sample data in `lib/mockData.ts`
2. Update global metadata in `app/layout.tsx`
3. Update footer links in `components/Footer.tsx`
4. Add your own blog posts in `content/blog/*.mdx`

## Email configuration

Set these environment variables before using form/newsletter features:

- `RESEND_API_KEY`
- `NEWSLETTER_FROM_EMAIL`
- `NEWSLETTER_ADMIN_EMAIL`
- `CONTACT_FROM_EMAIL`
- `CONTACT_TO_EMAIL`

If omitted, safe placeholders are used.

## Notes

- All sample image paths use existing files in `public/` so the template works immediately.
- You can remove any sections you do not need (newsletter, blog, lists, etc.).
