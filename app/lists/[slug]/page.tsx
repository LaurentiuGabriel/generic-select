import ProductCard from "@/components/ProductCard";
import { mockProducts } from "@/lib/mockData";

interface CategoryPageProps {
  params: {
    slug: string;
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;

  const listName = slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  const products = mockProducts.filter(
    (product) => product.list?.some((item) => item.toLowerCase() === listName.toLowerCase())
  ).sort(() => Math.random() - 0.5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center">
      <h1 className="text-4xl tracking-tight text-center text-zinc-900 mb-8 capitalize">
        {listName}
      </h1>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8 justify-items-center w-full">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center">
          <p className="text-zinc-500 text-lg mb-4">
            No items found in the {listName} list yet.
          </p>
          <p className="text-zinc-400">
            Add list mappings in lib/mockData.ts.
          </p>
        </div>
      )}
    </div>
  );
}
