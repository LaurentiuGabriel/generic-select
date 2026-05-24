'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { HeaderLinks, mockProducts } from '@/lib/mockData';

function getHeaderLinkHref(link: string): string {
  if (link === 'Products') {
    return '/products';
  }

  return `/${link.toLowerCase().replace(/\s+/g, '-')}`;
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof mockProducts>([]);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleSearchClickOutside = (event: MouseEvent) => {
    if (
      searchRef.current &&
      !searchRef.current.contains(event.target as Node) &&
      searchButtonRef.current &&
      !searchButtonRef.current.contains(event.target as Node)
    ) {
      closeSearch();
    }
  };

  const handleMenuClickOutside = (event: MouseEvent) => {
    if (
      isMenuOpen &&
      menuRef.current &&
      !menuRef.current.contains(event.target as Node) &&
      menuButtonRef.current &&
      !menuButtonRef.current.contains(event.target as Node)
    ) {
      closeMenu();
    }
  };

  useEffect(() => {
    if (isSearchOpen) {
      document.addEventListener('mousedown', handleSearchClickOutside);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      document.removeEventListener('mousedown', handleSearchClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleSearchClickOutside);
    };
  }, [isSearchOpen]);

  useEffect(() => {
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleMenuClickOutside);
    } else {
      document.removeEventListener('mousedown', handleMenuClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleMenuClickOutside);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      return;
    }

    const results = mockProducts
      .filter((item) => {
        const query = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)
        );
      })
      .slice(0, 5);

    setSearchResults(results);
  }, [searchQuery]);

  return (
    <>
      <header className="border-b border-zinc-200 fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md z-50 transition-all duration-200">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex-shrink-0 flex items-center">
              <Link
                href="/"
                className="text-2xl font-bold text-zinc-900 hover:text-zinc-700 transition-colors duration-200"
              >
                Generic.
              </Link>
            </div>

            <div className="hidden sm:flex sm:justify-center sm:flex-1">
              <div className="flex space-x-4">
                {HeaderLinks.map((link) => (
                  <Link
                    key={link}
                    href={getHeaderLinkHref(link)}
                    className="inline-flex items-center px-1 pt-1 border-b-2 border-transparent text-sm font-medium text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 capitalize transition-colors duration-200"
                  >
                    {link}
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                ref={searchButtonRef}
                onClick={() => setIsSearchOpen((prev) => !prev)}
                className={`p-2 rounded-full transition-colors duration-200 ${
                  isSearchOpen
                    ? 'bg-zinc-300 text-zinc-700'
                    : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-600'
                }`}
                aria-label="Search"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>

              <div className="sm:hidden flex items-center">
                <button
                  ref={menuButtonRef}
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="inline-flex items-center justify-center p-2 rounded-md text-zinc-500 hover:text-zinc-700 hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-zinc-500 transition-colors duration-200"
                  aria-expanded="false"
                >
                  <span className="sr-only">Open main menu</span>
                  <svg
                    className={`${isMenuOpen ? 'hidden' : 'block'} h-6 w-6`}
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                  <svg
                    className={`${isMenuOpen ? 'block' : 'hidden'} h-6 w-6`}
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {isSearchOpen && (
            <div
              ref={searchRef}
              className="fixed inset-x-4 top-20 mx-auto max-w-2xl opacity-100 translate-y-0 pointer-events-auto transition-all duration-300 ease-in-out z-50"
            >
              <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-zinc-200/50 overflow-hidden">
                <div className="p-4 border-b border-zinc-200/50">
                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="Search items..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-4 pr-10 py-3 bg-transparent border-none focus:outline-none focus:ring-0 text-zinc-900 placeholder-zinc-500"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <svg
                        className="w-5 h-5 text-zinc-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {searchResults.length > 0 && (
                  <div className="max-h-60 overflow-y-auto">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/product/${item.slug}`}
                        className="block px-4 py-3 hover:bg-zinc-50/50 transition-colors duration-150 border-b border-zinc-200/30 last:border-b-0"
                        onClick={closeSearch}
                      >
                        <div className="text-sm font-medium text-zinc-900">{item.name}</div>
                        <div className="text-xs text-zinc-500 mt-1 line-clamp-1">{item.description}</div>
                      </Link>
                    ))}
                  </div>
                )}

                {searchQuery && searchResults.length === 0 && (
                  <div className="px-4 py-6 text-center text-zinc-500 text-sm">
                    No items found matching &quot;{searchQuery}&quot;
                  </div>
                )}

                {!searchQuery && (
                  <div className="px-4 py-6 text-center text-zinc-500 text-sm">
                    Type to search through items
                  </div>
                )}
              </div>
            </div>
          )}

          <div ref={menuRef} className={`sm:hidden ${isMenuOpen ? 'block' : 'hidden'}`}>
            <div className="pt-2 pb-3 space-y-1 border-t border-zinc-200">
              {HeaderLinks.map((link) => (
                <Link
                  key={link}
                  href={getHeaderLinkHref(link)}
                  className="block px-3 py-2 text-base font-medium text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50 capitalize transition-colors duration-200"
                  onClick={closeMenu}
                >
                  {link}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      </header>

      <div className="h-16"></div>
    </>
  );
}
