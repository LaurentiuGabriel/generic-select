"use client"

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Globe, ArrowLeft, ExternalLink, X, ArrowUpRight } from "lucide-react";

// Website data matching your original list
const websites = [
  { url: "https://neal.fun/deep-sea/", category: "Education" },
  { url: "https://www.boredbutton.com/", category: "Fun" },
  { url: "https://www.atlasobscura.com/random", category: "Travel" },
  { url: "https://random-ize.com/random-website/", category: "Utility" },
  { url: "https://en.wikipedia.org/wiki/Special:Random", category: "Knowledge" },
  { url: "https://www.theuselessweb.com/", category: "Fun" },
  { url: "https://radio.garden/visit/stockholm/C0o18s3z", category: "Music" },
  { url: "https://apod.nasa.gov/apod/astropix.html", category: "Science" },
  { url: "https://www.geoguessr.com/explore", category: "Game" },
  { url: "https://artsandculture.google.com/", category: "Art" },
  { url: "https://thisissand.com/", category: "Creative" },
  { url: "https://lines.chromeexperiments.com/", category: "Creative" },
  { url: "https://www.universetoday.com/", category: "Science" },
  { url: "https://gallerix.org/", category: "Art"},
  { url: "http://www.openculture.com/", category: "Education"},
  { url: "https://www.howstuffworks.com/", category: "Knowledge"},
  { url: "https://www.futureme.org/", category: "Fun"},
  { url: "https://www.window-swap.com/", category: "Relaxation"},
  { url: "https://www.scribblemaps.com/", category: "Creative"},
  { url: "https://www.museumofplay.org/", category: "Fun"},
  { url: "https://www.calm.com/", category: "Relaxation"},
  { url: "https://www.buzzfeed.com/", category: "Entertainment"},
  { url: "https://www.brainpickings.org/", category: "Knowledge"},
  { url: "https://www.mentalfloss.com/", category: "Knowledge"},
  { url: "https://www.producthunt.com/", category: "Tech"},
  { url: "https://www.howtogeek.com/", category: "Tech"},
  { url: "https://www.lifehacker.com/", category: "Tech"},
  { url: "https://www.techcrunch.com/", category: "Tech"},
  { url: "https://www.engadget.com/", category: "Tech"},
  { url: "https://www.gizmodo.com/", category: "Tech"},
  { url: "https://www.nationalgeographic.com/", category: "Science"},
  { url: "https://www.scientificamerican.com/", category: "Science"},
  { url: "https://www.historicaltechtree.com/", category: "History" },
  { url: "https://www.thispersondoesnotexist.com/", category: "AI" },
  { url: "https://www.futuretimeline.net/", category: "Futurism" },
  { url: "https://www.99percentinvisible.org/", category: "Design" },
  { url: "https://www.theoatmeal.com/", category: "Comics" },
  { url: "https://www.sporcle.com/", category: "Quizzes" },
  { url: "https://www.howstuffworks.com/", category: "Education" },
  { url: "https://www.britannica.com/", category: "Knowledge" },
  { url: "https://www.openculture.com/", category: "Education" },
  { url: "https://www.khanacademy.org/", category: "Education" },
  { url: "https://www.udemy.com/", category: "Education" },
  { url: "https://headsnap.io/", category: "Fun" },
  { url: "https://www.zoomquilt.org/", category: "Art" },
  { url: "https://www.pointerpointer.com/", category: "Fun" },
  { url: "https://www.fallingfalling.com/", category: "Relaxation" },
  { url: "https://www.patience-is-a-virtue.org/", category: "Fun" },
  { url: "https://www.essaytyper.com/", category: "Fun" },
  { url: "https://www.sanger.dk/", category: "Fun" },
  { url: "https://www.zoomquilt.org/", category: "Art" },
  { url: "https://www.koalastothemax.com/", category: "Creative" },
  { url: "https://www.ismycomputeron.com/", category: "Fun" },
  { url: "https://www.howmanypeopleareinspacerightnow.com/", category: "Science" },
  { url: "https://www.bouncyballs.org/", category: "Fun" },
  { url: "https://www.patience-is-a-virtue.org/", category: "Fun" },
  { url: "https://www.essaytyper.com/", category: "Fun" },
  { url: "https://www.sanger.dk/", category: "Fun" },
  { url: "https://www.koalastothemax.com/", category: "Creative" },
  { url: "https://www.ismycomputeron.com/", category: "Fun" },
  { url: "https://www.howmanypeopleareinspacerightnow.com/", category: "Science" },
  { url: "https://www.bouncyballs.org/", category: "Fun" },
  { url: "https://www.pixelthoughts.co/", category: "Relaxation" },
  { url: "https://www.sloww.co/", category: "Wellness" },
  { url: "https://www.zenhabits.net/", category: "Wellness" },
  { url: "https://www.dave-bot.com", category: "Fun" },
  { url: "https://www.randomlists.com/", category: "Fun" },
  { url: "https://www.cs.stanford.edu/people/karpathy/advice.html", category: "Education" },
  { url: "https://www.timelinize.com", category: "Fun" },
  { url: "https://www.subwaybuilder.com/", category: "Fun" },
  { url: "https://www.historicaltechtree.com/", category: "History" },
  { url: "https://annas-archive.org/", category: "Knowledge" },
  { url: "https://adventofcode.com/" , category: "Programming" },
  { url: "https://badux.lol/", category: "Programming" },
  { url: "https://superbad.com/" , category: "Fun" },
  { url: "https://clickhole.com/", category: "Entertainment" },
  { url: "https://fallingfalling.com/", category: "Relaxation" },
  { url: "https://zzz.zoomquilt.org/", category: "Art" },
  { url: "https://theuselessweb.com/", category: "Fun" },
  { url: "https://play.typeracer.com/", category: "Game" },
  { url: "https://overthewire.org/wargames/", category: "Programming" },
  { url: "https://shih1.github.io/spiral/" , category: "Art" },
];

// Modal component
function CategoryModal({ 
  category, 
  sites, 
  isOpen, 
  onClose 
}: { 
  category: string;
  sites: typeof websites;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const getDomainFromUrl = (url: string) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  };

  const handleSiteClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden transform transition-all">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-200">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">{category}</h2>
            <p className="text-zinc-600 mt-1">{sites.length} sites in this category</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-zinc-600" />
          </button>
        </div>

        {/* Sites List */}
        <div className="overflow-y-auto max-h-[60vh]">
          <div className="p-6">
            <div className="grid gap-3">
              {sites.map((site, index) => (
                <button
                  key={index}
                  onClick={() => handleSiteClick(site.url)}
                  className="w-full text-left p-4 rounded-lg border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 transition-all duration-200 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-zinc-900 truncate group-hover:text-zinc-700">
                        {getDomainFromUrl(site.url)}
                      </h3>
                      <p className="text-sm text-zinc-500 mt-1 truncate">{site.url}</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-600 flex-shrink-0 ml-3" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50">
          <div className="flex justify-between items-center">
            <p className="text-sm text-zinc-600">
              Click any site to open in new tab
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StumblePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [currentSite, setCurrentSite] = useState<{ url: string; category: string } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const goToRandomSite = () => {
    setIsLoading(true);
    
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * websites.length);
      const randomSite = websites[randomIndex];
      
      setCurrentSite(randomSite);
      console.log(`Redirecting to: ${randomSite.url}`);
      
      window.open(randomSite.url, '_blank', 'noopener,noreferrer');
      setIsLoading(false);
    }, 800);
  };

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
  };

  const getDomainFromUrl = (url: string) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  };

  // Get unique categories
  const categories = Array.from(new Set(websites.map(site => site.category)));

  return (
    <div className="bg-zinc-100 min-h-screen flex flex-col">
      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8 text-center transform transition-all duration-300 hover:shadow-xl">
          
          {/* Icon */}
          <div className="mb-6">
            <div className="w-20 h-20 mx-auto bg-zinc-900 rounded-full flex items-center justify-center">
              <Globe className="w-10 h-10 text-white" />
            </div>
          </div>
          
          {/* Heading */}
          <h1 className="text-4xl font-bold text-zinc-900 mb-3">
            Stumble Web
          </h1>
          
          {/* Subheading */}
          <p className="text-zinc-600 text-lg mb-8">
            Click the button to discover a random, interesting corner of the internet.
          </p>

          {/* Current Site Info (if any) */}
          {currentSite && (
            <div className="mb-6 p-4 bg-zinc-50 rounded-lg border border-zinc-200">
              <p className="text-sm text-zinc-500 mb-1">Last discovered</p>
              <p className="font-medium text-zinc-900 truncate">
                {getDomainFromUrl(currentSite.url)}
              </p>
              <span className="inline-block mt-1 px-2 py-1 bg-zinc-200 text-zinc-700 text-xs rounded-full">
                {currentSite.category}
              </span>
            </div>
          )}
          
          {/* Stumble Button */}
          <button
            onClick={goToRandomSite}
            disabled={isLoading}
            className={`
              w-full bg-zinc-900 text-white font-bold py-4 px-6 rounded-xl text-lg
              transition-all duration-300 flex items-center justify-center space-x-2
              ${isLoading 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:bg-zinc-800 hover:transform hover:-translate-y-1 hover:shadow-lg'
              }
            `}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Discovering...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Take Me Somewhere</span>
              </>
            )}
          </button>

          {/* Info Text */}
          <p className="mt-6 text-sm text-zinc-500">
            Sites open in a new tab • Curated collection of interesting websites
          </p>
        </div>
      </main>

      {/* Categories Section */}
      <section className="bg-white border-t border-zinc-200 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-zinc-900 mb-8 text-center">
            Explore by Category
          </h2>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories.map((category) => {
              const categoryCount = websites.filter(site => site.category === category).length;
              return (
                <button
                  key={category}
                  onClick={() => handleCategoryClick(category)}
                  className="bg-zinc-100 rounded-lg p-4 text-center hover:bg-zinc-200 transition-all duration-200 hover:transform hover:-translate-y-1 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-zinc-300"
                >
                  <div className="text-sm font-medium text-zinc-900">{category}</div>
                  <div className="text-xs text-zinc-500 mt-1">{categoryCount} sites</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Category Modal */}
      {selectedCategory && (
        <CategoryModal
          category={selectedCategory}
          sites={websites.filter(site => site.category === selectedCategory)}
          isOpen={isModalOpen}
          onClose={closeModal}
        />
      )}
    </div>
  );
}