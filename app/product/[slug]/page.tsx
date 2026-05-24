import Image from "next/image";
import { mockProducts, lists } from "@/lib/mockData";
import SectionCard from "@/components/ListCard";

export async function generateStaticParams() {
  return mockProducts.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const { slug } = await params;
  const product = mockProducts.find((item) => item.slug === slug);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto py-20 text-center">
        <h1 className="text-3xl font-semibold">Item not found</h1>
        <p className="text-gray-600 mt-2">Please check the URL and try again.</p>
      </div>
    );
  }

  const mentionedLists = product.list && product.list.length > 0
    ? lists.filter((list) =>
        product.list!.some((listName) => list.name.toLowerCase() === listName.toLowerCase())
      )
    : [];

  return (
    <div className="max-w-5xl mx-auto py-16 px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="relative w-full h-96 rounded-xl overflow-hidden shadow-md">
          <Image
            src={product.imageUrl}
            alt={product.slug}
            fill
            className="w-full h-full object-contain object-center group-hover:opacity-90 transition-opacity"
          />
        </div>

        <div>
          <h1 className="text-4xl font-bold mb-6">{product.name}</h1>
          <p className="text-gray-700 leading-relaxed mb-6">{product.longDescription}</p>

          <p className="text-2xl font-semibold mb-6">${product.price}</p>

          <a
            href={product.link}
            className="inline-block bg-black text-white px-6 py-3 rounded-lg text-lg hover:opacity-80 transition"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open Source Link
          </a>
        </div>
      </div>

      {mentionedLists.length > 0 && (
        <div className="mt-16 border-t border-zinc-200 pt-12">
          <h2 className="text-2xl font-bold mb-8">Mentioned in</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentionedLists.map((list) => (
              <SectionCard key={list.name} list={list} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
