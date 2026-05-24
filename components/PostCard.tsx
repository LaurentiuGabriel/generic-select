import Link from 'next/link';
import Image from 'next/image';
import { PostMetadata } from '@/app/blog/page';

interface PostCardProps {
  post: PostMetadata;
}

export default function PostCard({ post }: PostCardProps) {
  const { title, date, excerpt, coverImage, slug, tags } = post;
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <Link href={`/blog/${slug}`} className="group block bg-white dark:bg-slate-800 rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 ease-in-out overflow-hidden transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-50">
      <div className="relative w-full h-56">
        <Image
          src={coverImage}
          alt={`Cover image for ${title}`}
          fill // Use fill instead of layout="fill"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105" // Use object-cover class instead of objectFit prop
        />
        <div className="absolute inset-0  group-hover:bg-opacity-10 transition-opacity duration-300"></div>
      </div>
      <div className="p-6">
        {tags && tags.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {tags.slice(0, 2).map(tag => (
              <span key={tag} className="text-xs font-semibold bg-sky-100 text-sky-700 dark:bg-sky-700 dark:text-sky-200 px-2 py-1 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        )}
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors duration-300 mb-2 leading-tight">
          {title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
          {formattedDate}
        </p>
        <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed line-clamp-3">
          {excerpt}
        </p>
        <div className="mt-4 text-sky-600 dark:text-sky-400 font-medium group-hover:underline flex items-center">
          Read more
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1 transition-transform duration-300 group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
    </Link>
  );
}