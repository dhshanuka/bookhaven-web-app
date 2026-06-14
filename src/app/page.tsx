'use client';

import React, { useState, useEffect } from 'react';
import { getBooks, getCategories } from '@/app/actions';
import BookCard from '@/components/BookCard';
import QuickViewModal from '@/components/QuickViewModal';
import { BookCardSkeleton, CategoryPillSkeleton } from '@/components/Skeleton';
import { Search, ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Storefront() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'stock_desc' | undefined>(undefined);
  const [page, setPage] = useState(1);

  const [books, setBooks] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isCatLoading, setIsCatLoading] = useState(true);

  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  // Load categories
  useEffect(() => {
    async function loadCategories() {
      try {
        const catData = await getCategories();
        setCategories(catData);
      } catch (err) {
        console.error(err);
      } finally {
        setIsCatLoading(false);
      }
    }
    loadCategories();
  }, []);

  // Load books
  useEffect(() => {
    async function loadBooks() {
      setIsLoading(true);
      try {
        const result = await getBooks({
          search: debouncedSearch,
          categoryId,
          sortBy,
          page,
          limit: 6,
        });
        setBooks(result.books);
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBooks();
  }, [debouncedSearch, categoryId, sortBy, page]);

  const handleCategorySelect = (id: string) => {
    setCategoryId(id);
    setPage(1);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'price_asc' || value === 'price_desc' || value === 'stock_desc') {
      setSortBy(value);
    } else {
      setSortBy(undefined);
    }
    setPage(1);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Banner */}
      <div className="relative mb-12 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-700 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="relative z-10 max-w-2xl">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold tracking-tight sm:text-5xl"
          >
            Find Your Next Favorite Story
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-lg text-indigo-100"
          >
            Explore our curated selection of books across science, literature, history, mysteries, and biographies.
          </motion.p>
        </div>
        <div className="absolute right-0 bottom-0 top-0 hidden w-1/3 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-indigo-500/30 via-transparent to-transparent md:block" />
      </div>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className="space-y-6 lg:col-span-1">
          {/* Search */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Title, author..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-600"
              />
            </div>
          </div>

          {/* Sort */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-2">
              Sort By
            </label>
            <div className="relative">
              <select
                onChange={handleSortChange}
                defaultValue=""
                className="w-full appearance-none rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="" className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">Newest Arrivals</option>
                <option value="price_asc" className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">Price: Low to High</option>
                <option value="price_desc" className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">Price: High to Low</option>
                <option value="stock_desc" className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">Availability / Stock</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            </div>
          </div>

          {/* Categories - Desktop */}
          <div className="hidden lg:block">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-3">
              Categories
            </h3>
            {isCatLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-8 bg-zinc-100 dark:bg-zinc-900 animate-pulse rounded-lg w-full" />
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => handleCategorySelect('all')}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    categoryId === 'all'
                      ? 'bg-indigo-55 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  <span>All Books</span>
                  <span className="text-xs font-normal opacity-70">
                    {categories.reduce((acc, cat) => acc + cat.count, 0)}
                  </span>
                </button>

                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      categoryId === cat.id
                        ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                        : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs font-normal opacity-70">{cat.count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Book Grid Area */}
        <div className="space-y-6 lg:col-span-3">
          {/* Categories - Mobile */}
          <div className="block lg:hidden overflow-x-auto pb-2 -mx-4 px-4 scrollbar-none">
            {isCatLoading ? (
              <CategoryPillSkeleton />
            ) : (
              <div className="flex gap-2 whitespace-nowrap">
                <button
                  onClick={() => handleCategorySelect('all')}
                  className={`rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-colors ${
                    categoryId === 'all'
                      ? 'bg-indigo-600 text-white'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                  }`}
                >
                  All ({categories.reduce((acc, cat) => acc + cat.count, 0)})
                </button>

                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition-colors ${
                      categoryId === cat.id
                        ? 'bg-indigo-600 text-white'
                        : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
                    }`}
                  >
                    {cat.name} ({cat.count})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Results Summary */}
          <div className="flex items-center justify-between text-sm text-zinc-500">
            <span>
              Showing <span className="font-bold text-zinc-900 dark:text-white">{totalCount}</span> books
            </span>
          </div>

          {/* Books Feed */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <BookCardSkeleton key={i} />
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl">
              <SlidersHorizontal className="h-10 w-10 text-zinc-300 dark:text-zinc-700 mb-4" />
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white">No books found</h3>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1 max-w-xs">
                Try adjusting your search keyword or switching categories.
              </p>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {books.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onQuickView={(id) => setSelectedBookId(id)}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-1.5 pt-8">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {[...Array(totalPages)].map((_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${
                      page === p
                        ? 'bg-indigo-600 text-white shadow'
                        : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Detailed QuickView modal */}
      <QuickViewModal
        bookId={selectedBookId}
        books={books}
        onClose={() => setSelectedBookId(null)}
      />
    </main>
  );
}
