'use client';

import React, { useState, useEffect } from 'react';
import { getBooks, getCategories, getAdminStats, createBook, updateBook, deleteBook } from '@/app/actions';
import { BookFormInput } from '@/lib/validations';
import BookForm from './components/BookForm';
import { Plus, Search, Edit2, Trash2, ShieldAlert, BookOpen, BarChart3, AlertCircle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalBooks: 0, totalStock: 0, lowStockBooks: 0 });
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  const [books, setBooks] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeEditBookId, setActiveEditBookId] = useState<string | null>(null);
  const [formInitialData, setFormInitialData] = useState<BookFormInput | null>(null);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [bookIdToDelete, setBookIdToDelete] = useState<string | null>(null);
  const [bookTitleToDelete, setBookTitleToDelete] = useState<string | null>(null);
  const [isDeleteSubmitting, setIsDeleteSubmitting] = useState(false);

  // Debounce Search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Load stats and categories
  const loadStatsAndCategories = async () => {
    try {
      const [statsData, catData] = await Promise.all([getAdminStats(), getCategories()]);
      setStats(statsData);
      setCategories(catData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsStatsLoading(false);
    }
  };

  useEffect(() => {
    loadStatsAndCategories();
  }, []);

  // Load books
  const loadBooks = async () => {
    setIsLoading(true);
    try {
      const result = await getBooks({
        search: debouncedSearch,
        categoryId,
        page,
        limit: 8,
      });
      setBooks(result.books);
      setTotalCount(result.totalCount);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [debouncedSearch, categoryId, page]);

  // Form Submit
  const handleFormSubmit = async (data: BookFormInput) => {
    setIsFormSubmitting(true);
    try {
      if (activeEditBookId) {
        await updateBook(activeEditBookId, data);
      } else {
        await createBook(data);
      }
      setIsFormOpen(false);
      loadBooks();
      loadStatsAndCategories();
    } catch (err) {
      console.error(err);
      alert('An error occurred while saving the book.');
    } finally {
      setIsFormSubmitting(false);
    }
  };

  // Trigger Edit
  const triggerEdit = (book: any) => {
    setActiveEditBookId(book.id);
    setFormInitialData({
      title: book.title,
      author: book.author,
      description: book.description,
      price: book.price,
      imageUrl: book.imageUrl,
      stock: book.stock,
      categoryId: book.categoryId,
    });
    setIsFormOpen(true);
  };

  // Trigger Add
  const triggerAdd = () => {
    setActiveEditBookId(null);
    setFormInitialData(null);
    setIsFormOpen(true);
  };

  // Trigger Delete Modal
  const triggerDelete = (id: string, title: string) => {
    setBookIdToDelete(id);
    setBookTitleToDelete(title);
    setIsDeleteOpen(true);
  };

  // Confirm Delete
  const confirmDelete = async () => {
    if (!bookIdToDelete) return;
    setIsDeleteSubmitting(true);
    try {
      await deleteBook(bookIdToDelete);
      setIsDeleteOpen(false);
      loadBooks();
      loadStatsAndCategories();
    } catch (err) {
      console.error(err);
      alert('Failed to delete book');
    } finally {
      setIsDeleteSubmitting(false);
      setBookIdToDelete(null);
      setBookTitleToDelete(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Title Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 dark:text-white">Admin Control Board</h1>
          <p className="text-sm text-zinc-550 dark:text-zinc-400 mt-1">
            Manage your catalog inventory, adjust prices, and monitor stock levels.
          </p>
        </div>
        <button
          onClick={triggerAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500 transition-colors self-start sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          <span>Add New Book</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
              Unique Titles
            </span>
            {isStatsLoading ? (
              <div className="h-8 w-16 bg-zinc-105 dark:bg-zinc-800 animate-pulse rounded mt-1" />
            ) : (
              <span className="text-2xl font-black text-zinc-900 dark:text-white mt-0.5 block">
                {stats.totalBooks}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
              Total Stock Volume
            </span>
            {isStatsLoading ? (
              <div className="h-8 w-16 bg-zinc-105 dark:bg-zinc-800 animate-pulse rounded mt-1" />
            ) : (
              <span className="text-2xl font-black text-zinc-900 dark:text-white mt-0.5 block">
                {stats.totalStock}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
              Low Stock Warnings
            </span>
            {isStatsLoading ? (
              <div className="h-8 w-16 bg-zinc-105 dark:bg-zinc-800 animate-pulse rounded mt-1" />
            ) : (
              <span className="text-2xl font-black text-zinc-900 dark:text-white mt-0.5 block">
                {stats.lowStockBooks}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Control Panel / Catalog Table */}
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden">
        {/* Table Filters */}
        <div className="flex flex-col gap-4 border-b border-zinc-200 p-5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author..."
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-4 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div className="w-full sm:w-48">
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value="all" className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-zinc-500">
            <thead className="bg-zinc-55 text-xs font-bold uppercase tracking-wider text-zinc-450 dark:bg-zinc-950 dark:text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th scope="col" className="px-6 py-4">Title</th>
                <th scope="col" className="px-6 py-4">Author</th>
                <th scope="col" className="px-6 py-4">Category</th>
                <th scope="col" className="px-6 py-4 text-right">Price</th>
                <th scope="col" className="px-6 py-4 text-center">Stock</th>
                <th scope="col" className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
              {isLoading ? (
                [...Array(5)].map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4.5 w-40 bg-zinc-100 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4.5 w-24 bg-zinc-100 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 w-20 bg-zinc-100 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="h-4 w-12 bg-zinc-100 dark:bg-zinc-800 rounded inline-block" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="h-4 w-8 bg-zinc-100 dark:bg-zinc-800 rounded inline-block" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-8 w-20 bg-zinc-100 dark:bg-zinc-800 rounded mx-auto" />
                    </td>
                  </tr>
                ))
              ) : books.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm font-medium text-zinc-400">
                    No books in catalog matching this search.
                  </td>
                </tr>
              ) : (
                books.map((book) => (
                  <tr key={book.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-white flex items-center gap-3">
                      <img src={book.imageUrl} alt={book.title} className="h-10 w-7 rounded bg-zinc-105 object-cover" />
                      <span className="line-clamp-1">{book.title}</span>
                    </td>
                    <td className="px-6 py-4 font-medium text-zinc-705 dark:text-zinc-300">{book.author}</td>
                    <td className="px-6 py-4 text-xs">
                      <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
                        {book.category.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-zinc-900 dark:text-white">
                      ${book.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center text-xs">
                      {book.stock === 0 ? (
                        <span className="inline-flex items-center rounded bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-950/20 dark:text-red-400">
                          Out
                        </span>
                      ) : book.stock < 3 ? (
                        <span className="inline-flex items-center rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 animate-pulse">
                          Low ({book.stock})
                        </span>
                      ) : (
                        <span className="font-semibold text-zinc-700 dark:text-zinc-300">{book.stock}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => triggerEdit(book)}
                          className="rounded p-1.5 text-zinc-500 hover:bg-zinc-105 hover:text-indigo-655 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-indigo-400 transition-colors"
                          title="Edit book"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => triggerDelete(book.id, book.title)}
                          className="rounded p-1.5 text-zinc-500 hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"
                          title="Delete book"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-zinc-200 p-5 dark:border-zinc-800">
            <span className="text-sm text-zinc-500 dark:text-zinc-450">
              Showing page <span className="font-semibold">{page}</span> of <span className="font-semibold">{totalPages}</span>
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Book form slide-over */}
      <BookForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        categories={categories}
        initialData={formInitialData}
        isLoading={isFormSubmitting}
      />

      {/* Delete Confirmation Overlay */}
      <AnimatePresence>
        {isDeleteOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Content card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  <AlertCircle className="h-5.5 w-5.5" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Delete catalog item?</h3>
              </div>

              <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Are you sure you want to remove <span className="font-semibold text-zinc-900 dark:text-white">"{bookTitleToDelete}"</span> from the store inventory database? This action is permanent and cannot be undone.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setIsDeleteOpen(false)}
                  className="rounded-lg border border-zinc-200 bg-white px-4.5 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={isDeleteSubmitting}
                  className="flex items-center gap-1.5 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-red-500 disabled:opacity-50 transition-colors"
                >
                  {isDeleteSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Confirm Delete</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
