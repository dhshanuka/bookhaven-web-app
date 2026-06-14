'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookSchema, BookFormInput } from '@/lib/validations';
import { X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Category {
  id: string;
  name: string;
}

interface BookFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BookFormInput) => Promise<void>;
  categories: Category[];
  initialData?: BookFormInput | null;
  isLoading?: boolean;
}

export default function BookForm({
  isOpen,
  onClose,
  onSubmit,
  categories,
  initialData = null,
  isLoading = false,
}: BookFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookFormInput>({
    resolver: zodResolver(BookSchema),
    defaultValues: initialData || {
      title: '',
      author: '',
      description: '',
      price: 0,
      imageUrl: '',
      stock: 0,
      categoryId: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    } else {
      reset({
        title: '',
        author: '',
        description: '',
        price: 0,
        imageUrl: '',
        stock: 0,
        categoryId: '',
      });
    }
  }, [initialData, reset, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-zinc-900"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
                {initialData ? 'Edit Book Details' : 'Add New Book'}
              </h2>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-150"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* Title */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-400">
                    Book Title
                  </label>
                  <input
                    type="text"
                    {...register('title')}
                    placeholder="e.g. Clean Code"
                    className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs font-medium text-red-550">{errors.title.message}</p>
                  )}
                </div>

                {/* Author */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-400">
                    Author Name
                  </label>
                  <input
                    type="text"
                    {...register('author')}
                    placeholder="e.g. Robert C. Martin"
                    className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.author && (
                    <p className="mt-1 text-xs font-medium text-red-550">{errors.author.message}</p>
                  )}
                </div>

                {/* Category Selection */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-400">
                    Category
                  </label>
                  <select
                    {...register('categoryId')}
                    className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  >
                    <option value="" className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="mt-1 text-xs font-medium text-red-555">{errors.categoryId.message}</p>
                  )}
                </div>

                {/* Price and Stock Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Price */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-400">
                      Price ($ USD)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      {...register('price')}
                      placeholder="19.99"
                      className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                    {errors.price && (
                      <p className="mt-1 text-xs font-medium text-red-550">{errors.price.message}</p>
                    )}
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-400">
                      Stock Count
                    </label>
                    <input
                      type="number"
                      {...register('stock')}
                      placeholder="10"
                      className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                    {errors.stock && (
                      <p className="mt-1 text-xs font-medium text-red-550">{errors.stock.message}</p>
                    )}
                  </div>
                </div>

                {/* Image URL */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-400">
                    Book Cover Image URL
                  </label>
                  <input
                    type="url"
                    {...register('imageUrl')}
                    placeholder="https://images.unsplash.com/... or similar"
                    className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  {errors.imageUrl && (
                    <p className="mt-1 text-xs font-medium text-red-550">{errors.imageUrl.message}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-400">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    {...register('description')}
                    placeholder="Provide a summary of the book..."
                    className="mt-1 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 outline-none transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 resize-none"
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs font-medium text-red-550">{errors.description.message}</p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5 dark:border-zinc-800 dark:bg-zinc-950/40 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500 disabled:opacity-50 transition-colors"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Book</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
