'use client';

import React from 'react';
import { useWishlist, WishlistBook } from '@/context/WishlistContext';
import { Heart, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

interface BookCardProps {
  book: WishlistBook & {
    category: {
      name: string;
    };
  };
  onQuickView: (bookId: string) => void;
}

export default function BookCard({ book, onQuickView }: BookCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isWishlisted = isInWishlist(book.id);

  const isLowStock = book.stock > 0 && book.stock < 3;
  const isOutOfStock = book.stock === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.2, ease: 'easeOut' } }}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 transition-shadow"
    >
      {/* Wishlist Toggle Button */}
      <div className="absolute right-3 top-3 z-10">
        <motion.button
          whileTap={{ scale: 0.8 }}
          whileHover={{ scale: 1.1 }}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(book);
          }}
          className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-colors hover:bg-white dark:bg-zinc-900/90 dark:hover:bg-zinc-900 ${
            isWishlisted ? 'text-red-500' : 'text-zinc-400 hover:text-red-500 dark:text-zinc-300'
          }`}
          aria-label="Add to Wishlist"
        >
          <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
        </motion.button>
      </div>

      {/* Book Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
        <img
          src={book.imageUrl}
          alt={book.title}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        {/* Action Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100 backdrop-blur-[2px]">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onQuickView(book.id)}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 shadow-md hover:bg-zinc-50 transition-colors"
          >
            <Eye className="h-4 w-4" />
            <span>Quick View</span>
          </motion.button>
        </div>

        {isOutOfStock && (
          <div className="absolute left-3 bottom-3 rounded bg-zinc-950/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            Out of Stock
          </div>
        )}
      </div>

      {/* Book Metadata */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-1 uppercase tracking-wider">
          {book.category.name}
        </span>
        <h3 className="font-bold text-zinc-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-1">
          {book.author}
        </p>

        {/* Stock Alert Status */}
        <div className="mt-2 min-h-[20px]">
          {isLowStock && (
            <span className="inline-block text-xs font-semibold text-red-600 dark:text-red-400 animate-pulse">
              Only {book.stock} left!
            </span>
          )}
          {isOutOfStock && (
            <span className="inline-block text-xs font-semibold text-zinc-500">
              Unavailable
            </span>
          )}
        </div>

        {/* Price */}
        <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
            ${book.price.toFixed(2)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
