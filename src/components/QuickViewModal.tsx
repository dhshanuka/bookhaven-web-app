'use client';

import React from 'react';
import { useWishlist, WishlistBook } from '@/context/WishlistContext';
import { Heart, X, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface QuickViewModalProps {
  bookId: string | null;
  books: (WishlistBook & {
    category: {
      name: string;
    };
    description: string;
  })[];
  onClose: () => void;
}

export default function QuickViewModal({ bookId, books, onClose }: QuickViewModalProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const book = books.find((b) => b.id === bookId);

  if (!book) return null;

  const isWishlisted = isInWishlist(book.id);
  const isLowStock = book.stock > 0 && book.stock < 3;
  const isOutOfStock = book.stock === 0;

  return (
    <AnimatePresence>
      {bookId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 z-10 rounded-full bg-zinc-100 p-2 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-950 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Body */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
              {/* Left Column: Image */}
              <div className="relative md:col-span-5 aspect-[3/4] md:aspect-auto md:h-[480px] bg-zinc-100 dark:bg-zinc-950">
                <img
                  src={book.imageUrl}
                  alt={book.title}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Right Column: Content */}
              <div className="md:col-span-7 flex flex-col p-6 sm:p-8 justify-between">
                <div>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
                    {book.category.name}
                  </span>
                  <h2 className="text-2xl font-black text-zinc-900 dark:text-white mt-1">
                    {book.title}
                  </h2>
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mt-0.5">
                    by <span className="text-zinc-800 dark:text-zinc-200">{book.author}</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <span className="text-2xl font-black text-zinc-900 dark:text-white">
                      ${book.price.toFixed(2)}
                    </span>

                    {/* Stock status indicator */}
                    {isOutOfStock ? (
                      <span className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        Out of Stock
                      </span>
                    ) : isLowStock ? (
                      <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-950/30 dark:text-red-400 animate-pulse">
                        <AlertTriangle className="h-3 w-3" />
                        Only {book.stock} left!
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-600 dark:bg-green-950/30 dark:text-green-400">
                        In Stock ({book.stock} available)
                      </span>
                    )}
                  </div>

                  {/* Divider */}
                  <hr className="my-5 border-zinc-100 dark:border-zinc-800" />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    Description
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-2 leading-relaxed h-36 overflow-y-auto pr-2">
                    {book.description}
                  </p>
                </div>

                {/* Footer Controls */}
                <div className="mt-6 flex items-center gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    onClick={onClose}
                    className="flex-1 rounded-lg bg-zinc-900 py-3 text-center text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
                  >
                    Close Window
                  </button>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => toggleWishlist(book)}
                    className={`flex h-12 w-12 items-center justify-center rounded-lg border shadow-sm transition-colors ${
                      isWishlisted
                        ? 'border-red-200 bg-red-50 text-red-500 dark:border-red-900/30 dark:bg-red-950/20'
                        : 'border-zinc-200 bg-white text-zinc-400 hover:text-red-500 dark:border-zinc-800 dark:bg-zinc-950'
                    }`}
                    aria-label="Toggle Wishlist"
                  >
                    <Heart className={`h-5.5 w-5.5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
