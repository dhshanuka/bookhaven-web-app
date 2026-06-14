import { z } from 'zod';

export const BookSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  author: z.string().min(1, 'Author is required').max(100),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.preprocess((val) => {
    const num = Number(val);
    return isNaN(num) ? undefined : num;
  }, z.number().min(0.01, 'Price must be greater than 0')),
  imageUrl: z.string().url('Must be a valid URL'),
  stock: z.preprocess((val) => {
    const num = Number(val);
    return isNaN(num) ? undefined : num;
  }, z.number().int().min(0, 'Stock cannot be negative')),
  categoryId: z.string().min(1, 'Category is required'),
});

export type BookFormInput = z.infer<typeof BookSchema>;
