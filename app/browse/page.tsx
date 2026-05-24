import SectionCard from "@/components/CategoryCard";
import { sections } from "@/lib/mockData";

export default function BrowsePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl text-center tracking-tight text-zinc-900 mb-8">
        Browse Categories
      </h1>
      <p className="mt-6 mb-10 max-w-2xl text-center mx-auto text-lg text-zinc-600">
        Replace these sample categories with your own structure and naming.
      </p>

      {sections.length > 0 ? (
        <div className="flex justify-center">
          <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8 justify-items-center">
            {sections.map((section) => (
              <SectionCard key={section.name} section={section} />
            ))}
          </div>
        </div>
      ) : (
        <p className="text-zinc-500 text-center">
          No categories found yet.
        </p>
      )}
    </div>
  );
}
