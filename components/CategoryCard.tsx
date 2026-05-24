import { Section } from "@/lib/types";
import Image from "next/image";
import Link from "next/link";

interface CategoryCardProps {
  section: Section;
}

export default function SectionCard({ section }: CategoryCardProps) {
  return (
    <Link
      href={section.link}
      className="group block relative z-0"
    >
      <div className="w-80 bg-white rounded-xl shadow-lg border border-zinc-100 overflow-hidden relative ">
        {/* Container for the image */}
        <div className="relative aspect-[4/3] bg-white group-hover:opacity-90 transition-opacity p-4">
          {/* Top Right Floating Icon/Button */}
          <button
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full shadow-md z-20 text-zinc-600 hover:text-zinc-900 transition"
            aria-label="View section details"
          >
            <span className="text-xl">↗</span>
          </button>

          {/* Image Display */}
          <Image
            src={section.imageUrl}
            alt={section.name}
            width={400}
            height={300}
            className="w-full h-full object-contain object-center"
          />
        </div>

        {/* Bottom Content Area */}
        <div className="px-4 py-3 flex justify-between items-end">
          <div>
            <h3 className="text-md font-medium text-zinc-500 leading-snug">
              {section.name}
            </h3>
            <p className="text-xs text-zinc-500 mt-1">
              {section.description}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}