import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import PostCard from '@/components/PostCard';

export interface PostMetadata {
  title: string;
  date: string;
  excerpt: string;
  coverImage: string;
  slug: string;
  author?: string;
  tags?: string[];
}

async function getPostMetadata(): Promise<PostMetadata[]> {
  const postsDirectory = path.join(process.cwd(), 'content/blog');
  const filenames = fs.readdirSync(postsDirectory);

  const posts = filenames
    .filter((filename) => filename.endsWith('.md') || filename.endsWith('.mdx'))
    .map((filename) => {
      const filePath = path.join(postsDirectory, filename);
      const fileContents = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(fileContents);

      if (!data.title || !data.date || !data.excerpt || !data.coverImage || !data.slug) {
        console.warn(`Missing frontmatter in ${filename}`);
        return null;
      }

      return {
        title: data.title,
        date: data.date,
        excerpt: data.excerpt,
        coverImage: data.coverImage,
        slug: data.slug,
        author: data.author,
        tags: data.tags,
      } as PostMetadata;
    })
    .filter((post): post is PostMetadata => post !== null);

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export const metadata = {
  title: 'Blog',
  description: 'Share updates, notes, and editorial content for your project.',
};

export default async function BlogIndexPage() {
  const posts = await getPostMetadata();

  if (!posts || posts.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-4xl font-bold mb-8 text-gray-800 dark:text-white">Blog</h1>
        <p className="text-xl text-gray-600 dark:text-gray-300">No posts yet. Check back soon!</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-100 py-12">
      <div className="container mx-auto px-4">
        <header className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text text-zinc-700 dark:from-sky-400 dark:to-indigo-500 pb-2">
            Blog
          </h1>
          <p className="mt-4 text-lg md:text-xl text-slate-600 dark:text-zinc-800 max-w-2xl mx-auto">
            Publish insights, updates, and stories relevant to your audience.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}
