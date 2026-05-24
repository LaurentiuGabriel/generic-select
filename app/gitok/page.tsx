"use client";

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, GitFork, ExternalLink, Github, Terminal } from 'lucide-react';

interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
  html_url: string;
  owner: {
    avatar_url: string;
    login: string;
  };
}

export default function GitTok() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  // Fetch repos with > 20 stars, sorted by recent activity for fresh content
  const fetchRepos = async () => {
    try {
      const response = await fetch(
        `https://api.github.com/search/repositories?q=stars:>20&sort=updated&order=desc&page=${page}&per_page=10`
      );
      const data = await response.json();
      setRepos((prev) => [...prev, ...data.items]);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching repos:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepos();
  }, [page]);

  // Infinite scroll trigger when reaching the bottom
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 100) {
      setPage((prev) => prev + 1);
    }
  };

  if (loading && repos.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-50">
        <div className="animate-pulse text-zinc-400 font-medium tracking-tight">Curating Repositories...</div>
      </div>
    );
  }

  return (
    <div 
      className="h-[calc(100vh-64px)] overflow-y-scroll snap-y snap-mandatory bg-zinc-50 scrollbar-hide"
      onScroll={handleScroll}
    >
      {repos.map((repo) => (
        <section 
          key={repo.id} 
          className="h-[calc(100vh-64px)] w-full snap-start snap-always flex items-center justify-center p-4 md:p-8"
        >
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative w-full max-w-2xl bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden flex flex-col"
            style={{ height: '80vh' }}
          >
            {/* Header / Avatar */}
            <div className="p-8 pb-4 flex items-center gap-4">
              <img 
                src={repo.owner.avatar_url} 
                alt={repo.owner.login} 
                className="w-12 h-12 rounded-full border border-zinc-100 shadow-sm"
              />
              <div>
                <h3 className="text-zinc-500 text-sm font-medium tracking-wide uppercase">@{repo.owner.login}</h3>
                <h2 className="text-2xl font-bold text-zinc-900 tracking-tight leading-none">{repo.name}</h2>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-grow p-8 pt-0 flex flex-col justify-center">
              <div className="space-y-6">
                <p className="text-xl text-zinc-600 leading-relaxed font-light">
                  {repo.description || "No description provided for this repository."}
                </p>
                
                <div className="flex flex-wrap gap-3">
                  {repo.language && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-medium border border-zinc-200">
                      <Terminal size={12} className="mr-1.5" />
                      {repo.language}
                    </span>
                  )}
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-50 text-zinc-600 text-xs font-medium border border-zinc-100">
                    <Star size={12} className="mr-1.5 fill-yellow-400 text-yellow-400" />
                    {repo.stargazers_count.toLocaleString()}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-50 text-zinc-600 text-xs font-medium border border-zinc-100">
                    <GitFork size={12} className="mr-1.5" />
                    {repo.forks_count.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Action */}
            <div className="p-8 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between">
              <div className="text-zinc-400 text-xs italic">
                Swipe down for next discovery
              </div>
              <a 
                href={repo.html_url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors shadow-lg"
              >
                View Repository <ExternalLink size={16} />
              </a>
            </div>
          </motion.div>
        </section>
      ))}
    </div>
  );
}