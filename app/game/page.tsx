import Link from "next/link";

const games = [
  {
    title: "MindMaze",
    href: "/game/mindmaze",
    description:
      "Navigate the cursed castle by answering trivia questions and lift the curse!",
    icon: "🧠",
  },
  {
    title: "ChipBuilder",
    href: "/game/chipbuilder",
    description:
      "Build a computer from scratch! Start with logic gates, design circuits, construct a CPU, and write programs that run on your creation.",
    icon: "🔧",
  },
  {
    title: "Poker",
    href: "/game/poker",
    description:
      "Play heads-up Texas Hold'em against the computer. Start with 1,000 chips and see who busts first!",
    icon: "🃏",
  },
  {
    title: "Chess",
    href: "/game/chess",
    description:
      "Play chess against the computer. Choose your color and difficulty, and try to achieve checkmate!",
    icon: "♟",
  },
  {
    title: "Go",
    href: "/game/go",
    description:
      "Play the ancient strategy game of Go against the computer. Surround territory, capture stones, and control the board!",
    icon: "⚫",
  },
  {
    title: "Bridge",
    href: "/game/bridge",
    description:
      "Play contract bridge with three computer players. Bid for a contract, play tricks, and score your way to victory!",
    icon: "🂡",
  },
];

export default function GamePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl text-center tracking-tight text-zinc-900 mb-8">
        Fun & Games
      </h1>
      <p className="mt-6 mb-10 max-w-2xl text-center mx-auto text-lg text-zinc-600">
        Take a break and challenge yourself with our collection of interactive
        games.
      </p>

      <div className="flex justify-center">
        <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 xl:gap-x-8 justify-items-center">
          {games.map((game) => (
            <Link
              key={game.title}
              href={game.href}
              className="group w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-6 transition-all duration-200 hover:shadow-lg hover:border-zinc-300"
            >
              <div className="text-4xl mb-4">{game.icon}</div>
              <h2 className="text-xl font-semibold text-zinc-900 group-hover:text-zinc-700 transition-colors duration-200">
                {game.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-500">{game.description}</p>
              <span className="mt-4 inline-block text-sm font-medium text-zinc-900 group-hover:text-zinc-600 transition-colors duration-200">
                Play now &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
