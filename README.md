# Generic Catalog Starter

A generic Next.js starter for building curated catalogs, product directories, or resource collections.

Inspired by [select.supply](https://select.supply/).

<img width="937" height="689" alt="image" src="https://github.com/user-attachments/assets/fd857971-e204-4a59-8f8f-ce82ccc4badd" />
<img width="703" height="697" alt="image" src="https://github.com/user-attachments/assets/c83f5f1a-05f1-41d5-9d5f-008837c527c2" />
<img width="715" height="681" alt="image" src="https://github.com/user-attachments/assets/c9c3c735-3476-4213-a410-20e6763d4b51" />
<img width="738" height="650" alt="image" src="https://github.com/user-attachments/assets/6e76aac5-2985-42b4-8de0-eba869036867" />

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
