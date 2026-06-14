'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { BookSchema, BookFormInput } from '@/lib/validations';

async function verifyAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== 'ADMIN') {
    throw new Error('Unauthorized: Admin access required');
  }
}

interface GetBooksParams {
  search?: string;
  categoryId?: string;
  sortBy?: 'price_asc' | 'price_desc' | 'stock_desc';
  page?: number;
  limit?: number;
}

export async function getBooks(params: GetBooksParams = {}) {
  const { search, categoryId, sortBy, page = 1, limit = 6 } = params;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (search) {
    where.OR = [
      { title: { contains: search } },
      { author: { contains: search } },
    ];
  }

  if (categoryId && categoryId !== 'all') {
    where.categoryId = categoryId;
  }

  let orderBy: any = {};
  if (sortBy === 'price_asc') {
    orderBy = { price: 'asc' };
  } else if (sortBy === 'price_desc') {
    orderBy = { price: 'desc' };
  } else if (sortBy === 'stock_desc') {
    orderBy = { stock: 'desc' };
  } else {
    orderBy = { createdAt: 'desc' };
  }

  try {
    const [books, totalCount] = await Promise.all([
      prisma.book.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: true,
        },
      }),
      prisma.book.count({ where }),
    ]);

    return {
      books,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      currentPage: page,
    };
  } catch (error) {
    console.error('Error fetching books:', error);
    throw new Error('Failed to fetch books');
  }
}

export async function getCategories() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { books: true },
        },
      },
    });
    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      count: cat._count.books,
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }
}

export async function createBook(data: BookFormInput) {
  await verifyAdmin();
  const validatedData = BookSchema.parse(data);

  try {
    const book = await prisma.book.create({
      data: validatedData,
    });
    revalidatePath('/');
    revalidatePath('/admin');
    return { success: true, book };
  } catch (error) {
    console.error('Failed to create book:', error);
    throw new Error('Failed to create book');
  }
}

export async function updateBook(id: string, data: BookFormInput) {
  await verifyAdmin();
  const validatedData = BookSchema.parse(data);

  try {
    const book = await prisma.book.update({
      where: { id },
      data: validatedData,
    });
    revalidatePath('/');
    revalidatePath('/admin');
    return { success: true, book };
  } catch (error) {
    console.error('Failed to update book:', error);
    throw new Error('Failed to update book');
  }
}

export async function deleteBook(id: string) {
  await verifyAdmin();

  try {
    await prisma.book.delete({
      where: { id },
    });
    revalidatePath('/');
    revalidatePath('/admin');
    return { success: true };
  } catch (error) {
    console.error('Failed to delete book:', error);
    throw new Error('Failed to delete book');
  }
}

export async function getAdminStats() {
  await verifyAdmin();

  try {
    const books = await prisma.book.findMany({
      select: {
        stock: true,
      },
    });

    const totalBooks = books.length;
    const totalStock = books.reduce((acc, book) => acc + book.stock, 0);
    const lowStockBooks = books.filter((book) => book.stock < 3).length;

    return {
      totalBooks,
      totalStock,
      lowStockBooks,
    };
  } catch (error) {
    console.error('Failed to fetch admin stats:', error);
    throw new Error('Failed to fetch admin stats');
  }
}
