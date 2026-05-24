import { Product } from "@/lib/types";
import Image from "next/image";
import { ThumbsUp, Percent, Star } from "lucide-react";
import Link from "next/link";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const renderBadge = () => {
    if (!product.badge) return null;

    let icon = null;
    let badgeClasses = "";
    let label = product.badge;

    switch (product.badge.toLowerCase()) {
      case "top pick":
        icon = <ThumbsUp className="w-4 h-4 text-yellow-700" />;
        badgeClasses = "bg-yellow-300/90 text-yellow-900 border border-yellow-400";
        break;
      case "best value":
        icon = <Percent className="w-4 h-4 text-blue-700" />;
        badgeClasses = "bg-blue-300/90 text-blue-900 border border-blue-400";
        break;
      case "sponsoring":
        icon = <Star className="w-4 h-4 text-green-700" />;
        badgeClasses = "bg-green-300/90 text-green-900 border border-green-400";
        label = "Featured";
        break;
      case "new":
        icon = <Star className="w-4 h-4 text-purple-700" />;
        badgeClasses = "bg-purple-300/90 text-purple-900 border border-purple-400";
        break;
      default:
        return null;
    }

    return (
      <div
        className={`absolute top-2 left-2 px-2 py-1 rounded-md flex items-center gap-1 text-xs font-medium shadow z-30 ${badgeClasses}`}
      >
        {icon}
        <span>{label}</span>
      </div>
    );
  };

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block relative z-0"
    >
      <div className="w-80 bg-white rounded-xl shadow-lg border border-zinc-100 overflow-hidden relative transition-all duration-300 ease-in-out group-hover:-translate-y-2 group-hover:shadow-xl">
        {/* Container for the image and the floating icon */}
        <div className="relative aspect-[4/3] bg-white transition-opacity p-4">
          <button
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full shadow-md z-20 text-zinc-600 hover:text-zinc-900 transition"
            aria-label="View item details"
          >
            <span className="text-xl">↗</span>
          </button>

          <div className="w-full h-full">
            <Image
              src={product.imageUrl}
              alt={product.name}
              width={400}
              height={300}
              className="w-full h-full object-contain object-center"
            />
          </div>

          {renderBadge()}
        </div>

        <div className="px-4 py-3 flex justify-between items-end">
          <div>
            <p className="text-xs text-zinc-500">
              {product.category}
            </p>
            <h3 className="text-md font-medium text-zinc-500 leading-snug">
              {product.name}
            </h3>
          </div>
          <div className="text-lg font-semibold text-zinc-700">
            ${product.price}
          </div>
        </div>
      </div>
    </Link>
  );
}
