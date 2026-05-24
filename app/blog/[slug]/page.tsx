import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { MDXRemote } from 'next-mdx-remote/rsc';
import Image from 'next/image';
import Link from 'next/link';

const components = {
  h1: (props: any) => <h1 className="text-3xl font-bold mt-8 mb-4" {...props} />,
  h2: (props: any) => <h2 className="text-2xl font-bold mt-6 mb-3" {...props} />,
  h3: (props: any) => <h3 className="text-xl font-bold mt-4 mb-2" {...props} />,
  h4: (props: any) => <h4 className="text-lg font-bold mt-4 mb-2" {...props} />,
  h5: (props: any) => <h5 className="text-base font-bold mt-3 mb-1" {...props} />,
  h6: (props: any) => <h6 className="text-sm font-bold mt-3 mb-1" {...props} />,
  p: (props: any) => <p className="mb-4 leading-relaxed" {...props} />,
  a: (props: any) => <a className="text-blue-600 hover:underline" {...props} />,
  ul: (props: any) => <ul className="list-disc list-inside mb-4" {...props} />,
  ol: (props: any) => <ol className="list-decimal list-inside mb-4" {...props} />,
  li: (props: any) => <li className="mb-1" {...props} />,
  blockquote: (props: any) => <blockquote className="border-l-4 border-gray-300 pl-4 italic my-4" {...props} />,
  code: (props: any) => <code className="bg-gray-100 rounded px-1 py-0.5 text-sm" {...props} />,
  pre: (props: any) => <pre className="bg-gray-100 rounded p-4 overflow-x-auto my-4" {...props} />,
  Image,
  Link,
};

interface PostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getPost(slug: string) {
  const postsDirectory = path.join(process.cwd(), 'content/blog');
  const filePath = path.join(postsDirectory, `${slug}.mdx`);

  try {
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    return { frontmatter: data, content };
  } catch (error) {
    console.error(`Error reading post ${slug}:`, error);
    return null;
  }
}

export async function generateStaticParams() {
  const postsDirectory = path.join(process.cwd(), 'content/blog');
  const filenames = fs.readdirSync(postsDirectory);

  return filenames
    .filter((filename) => filename.endsWith('.md') || filename.endsWith('.mdx'))
    .map((filename) => ({
      slug: filename.replace(/\.(md|mdx)$/, ''),
    }));
}

export async function generateMetadata({ params }: PostPageProps) {
  const post = await getPost((await params).slug);

  if (!post) {
    return {
      title: 'Post Not Found',
    };
  }

  return {
    title: post.frontmatter.title,
    description: post.frontmatter.excerpt,
    openGraph: {
        title: post.frontmatter.title,
        description: post.frontmatter.excerpt,
        images: [post.frontmatter.coverImage || '/public/first-post-banner.jpg'],
    },
  };
}



export default async function BlogPostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return (
      <div className="bg-zinc-100 container mx-auto px-4 py-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Post not found</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Sorry, we couldn't find the post you were looking for.
        </p>
        <Link href="/blog" className="mt-8 inline-block bg-sky-600 hover:bg-sky-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-300">
            Back to Blog
        </Link>
      </div>
    );
  }

  const { frontmatter, content } = post;
  const formattedDate = new Date(frontmatter.date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <article className="bg-white dark:bg-zinc-100 py-12 md:py-20">
      <div className="container mx-auto px-4 max-w-3xl">
        <header className="mb-10 md:mb-12 border-b dark:border-slate-700 pb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-800 mb-4 leading-tight">
            {frontmatter.title}
          </h1>
          <div className="flex flex-wrap items-center text-slate-500 dark:text-slate-400 text-sm md:text-base">
            <p>By {frontmatter.author || 'Anonymous'}</p>
            <span className="mx-2 hidden md:inline">|</span>
            <time dateTime={frontmatter.date} className="mt-1 md:mt-0">{formattedDate}</time>
            {frontmatter.tags && frontmatter.tags.length > 0 && (
              <>
                <span className="mx-2 hidden md:inline">|</span>
                <div className="flex flex-wrap gap-2 mt-1 md:mt-0">
                  {frontmatter.tags.map((tag: string) => (
                    <span key={tag} className="text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-700 dark:text-indigo-200 px-2 py-0.5 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </header>

        {frontmatter.coverImage && (
          <div className="mb-8 md:mb-12 rounded-lg overflow-hidden shadow-lg">
            <Image
              src={frontmatter.coverImage}
              alt={`Cover image for ${frontmatter.title}`}
              width={1200}
              height={630}
              className="w-full h-auto object-cover"
              priority
            />
          </div>
        )}

        <div className="prose prose-lg dark:prose-invert max-w-none
                        prose-headings:font-semibold prose-headings:text-slate-800 dark:prose-headings:text-slate-100
                        prose-a:text-sky-600 dark:prose-a:text-sky-400 hover:prose-a:underline
                        prose-img:rounded-md prose-img:shadow-md">
          <MDXRemote source={content} components={components} />
        </div>

        <div className="mt-12 pt-8 border-t dark:border-slate-700 text-center">
          <Link href="/blog" className="text-sky-600 dark:text-sky-400 hover:underline font-medium">
            ← Back to all posts
          </Link>
        </div>
      </div>
    </article>
  );
}
