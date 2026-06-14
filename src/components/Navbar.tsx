'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useWishlist } from '@/context/WishlistContext';
import { Heart, BookOpen, LogOut, User, X, Trash2, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { data: session } = useSession();
  const { wishlist, toggleWishlist } = useWishlist();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/80 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-indigo-600 dark:text-indigo-400 group">
            <BookOpen className="h-6 w-6 transition-transform group-hover:scale-110" />
            <span>BookHaven</span>
          </Link>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Wishlist Button */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="relative p-2 text-zinc-600 hover:text-red-500 transition-colors dark:text-zinc-300"
              aria-label="View Wishlist"
            >
              <Heart className={`h-6 w-6 ${wishlist.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
              <AnimatePresence>
                {wishlist.length > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white"
                  >
                    {wishlist.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Admin/User Section */}
            {session ? (
              <div className="flex items-center gap-3">
                {(session.user as any)?.role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200 transition-colors dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                  >
                    <Shield className="h-4 w-4 text-indigo-500" />
                    <span className="hidden sm:inline">Admin Panel</span>
                  </Link>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="p-2 text-zinc-500 hover:text-zinc-900 transition-colors dark:text-zinc-400 dark:hover:text-zinc-100"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-full border border-zinc-200 px-4 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                <User className="h-4 w-4 text-zinc-500" />
                <span>Admin Login</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Wishlist Drawer Overlay */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col bg-white shadow-xl dark:bg-zinc-900"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-5 dark:border-zinc-800">
                <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-white">
                  <Heart className="h-5 w-5 text-red-500 fill-red-500" />
                  <span>Your Wishlist ({wishlist.length})</span>
                </h2>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-6">
                {wishlist.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <Heart className="h-12 w-12 text-zinc-300 dark:text-zinc-700 mb-4 stroke-[1.5]" />
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Your wishlist is empty.</p>
                    <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">Explore the shop and add some books!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {wishlist.map((book) => (
                      <motion.div
                        key={book.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex gap-4 border-b border-zinc-100 pb-4 dark:border-zinc-800 last:border-0"
                      >
                        <div className="h-20 w-14 flex-shrink-0 overflow-hidden rounded-md bg-zinc-100 shadow-sm">
                          <img
                            src={book.imageUrl}
                            alt={book.title}
                            className="h-full w-full object-cover object-center"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-center">
                          <h3 className="font-semibold text-sm text-zinc-950 dark:text-white line-clamp-1">
                            {book.title}
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{book.author}</p>
                          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-1.5">
                            ${book.price.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <button
                            onClick={() => toggleWishlist(book)}
                            className="rounded-full p-2 text-zinc-400 hover:bg-red-50 hover:text-red-500 dark:text-zinc-500 dark:hover:bg-red-950/30 dark:hover:text-red-400 transition-colors"
                            title="Remove from wishlist"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              {wishlist.length > 0 && (
                <div className="border-t border-zinc-200 bg-zinc-50 px-6 py-5 dark:border-zinc-800 dark:bg-zinc-950/40">
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="w-full rounded-lg bg-indigo-600 py-3 text-center text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
