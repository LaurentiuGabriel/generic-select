'use client';

import { useState, useEffect, useCallback } from 'react';
import { mockProducts } from '@/lib/mockData';
import type { Product } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
const BATCH_SIZE = 18;

export default function ProductsPage() {
    const [displayedProducts, setDisplayedProducts] = useState<Product[]>([]);
    const [currentBatch, setCurrentBatch] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const totalProducts = mockProducts.length;
        const loadedCount = (currentBatch + 1) * BATCH_SIZE;
        setHasMore(loadedCount < totalProducts);
    }, [currentBatch]);

    useEffect(() => {
        loadMoreProducts();
    }, []);

    const loadMoreProducts = useCallback(async () => {
        if (isLoading) return;

        setIsLoading(true);

        await new Promise(resolve => setTimeout(resolve, 500));

        const startIndex = currentBatch * BATCH_SIZE;
        const endIndex = startIndex + BATCH_SIZE;
        const newProducts = mockProducts.slice(startIndex, endIndex);

        setDisplayedProducts(prev => [...prev, ...newProducts]);
        setCurrentBatch(prev => prev + 1);
        setIsLoading(false);
    }, [currentBatch, isLoading]);

    useEffect(() => {
        return () => {
            setDisplayedProducts([]);
            setCurrentBatch(0);
            setHasMore(true);
        };
    }, []);

    return (
        <div className="min-h-screen bg-white">
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <h1 className="text-3xl font-bold text-zinc-800 text-center">All Items</h1>
                    <p className="text-zinc-500 mt-2 text-center">
                        Replace these sample records with your own catalog entries
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-8 justify-items-center w-full">

                    {displayedProducts.map((product) => (
                        <ProductCard key={product.slug} product={product} />
                    ))}
                </div>

                {isLoading && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
          </div>
        )}

                {hasMore && !isLoading && (
                    <div className="sticky bottom-8 flex justify-center mt-8">
                        <button
                            onClick={loadMoreProducts}
                            className="bg-white bg-opacity-80 text-zinc-700 px-4 py-2 rounded-lg text-lg font-semibold hover:bg-opacity-70 transition-all duration-200 backdrop-blur-sm shadow-lg transform hover:scale-105"
                            aria-label="Load more items"
                        >
                            Show more
                        </button>
                    </div>
                )}

                {!hasMore && displayedProducts.length > 0 && (
                    <div className="text-center py-8">
                        <p className="text-gray-500 text-lg">
                            You have reached the end of the sample dataset
                        </p>
                    </div>
                )}

                {!displayedProducts.length && !isLoading && (
                    <div className="text-center py-16">
                        <p className="text-gray-500 text-lg">No items found</p>
                    </div>
                )}
            </div>
        </div>
    );
}
