import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-center space-x-6 mb-4">
          <Link
            href="https://example.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-900 text-xs transition-colors duration-150"
          >
            Website
          </Link>
          <Link
            href="https://example.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-900 text-xs transition-colors duration-150"
          >
            Docs
          </Link>
          <Link
            href="https://example.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-900 text-xs transition-colors duration-150"
          >
            Support
          </Link>
        </div>

        <p className="text-center text-sm text-zinc-500">
          Your Brand © {currentYear}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
