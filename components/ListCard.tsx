import { List } from "@/lib/types";
import Image from "next/image";
import Link from "next/link";

interface CategoryCardProps {
  list: List;
}

export default function SectionCard({ list }: CategoryCardProps) {
  return (
    <Link
      href={list.url}
      className="group block relative z-0"
    >
      <div className="w-80 bg-white rounded-xl shadow-lg border border-zinc-100 overflow-hidden relative transition-all duration-300 ease-in-out group-hover:-translate-y-2 group-hover:shadow-xl">
        {/* Container for the image and the floating icon */}
        <div className="relative aspect-[4/3] bg-white transition-opacity p-4">
          {/* Top Right Floating Icon/Button */}
          <button
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full shadow-md z-20 text-zinc-600 hover:text-zinc-900 transition"
            aria-label="View list details"
          >
            <span className="text-xl">↗</span>
          </button>

          {/* Image Display */}
          <div className="w-full h-full">
            <Image
              src={list.pictureUrl}
              alt={list.name}
              width={400}
              height={300}
              className="w-full h-full object-contain object-center"
            />
          </div>
        </div>

        {/* Bottom Content Area */}
        <div className="px-4 py-3">
          <div>
            <h3 className="text-md font-medium text-zinc-900 leading-snug">
              {list.name}
            </h3>
            <p className="mt-1 text-sm text-zinc-600 line-clamp-2">
              {list.description}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
