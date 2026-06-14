import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Clean existing database records
  await prisma.book.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Users (Admin & Customer)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@bookshop.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.create({
    data: {
      name: 'BookShop Admin',
      email: adminEmail,
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
  });
  console.log(`Admin user created: ${admin.email}`);

  const customerEmail = 'user@bookshop.com';
  const customerPassword = 'UserPassword123!';
  const hashedCustomerPassword = await bcrypt.hash(customerPassword, 10);

  const customer = await prisma.user.create({
    data: {
      name: 'BookShop Customer',
      email: customerEmail,
      password: hashedCustomerPassword,
      role: 'USER',
    },
  });
  console.log(`Customer user created: ${customer.email}`);

  // 3. Create Categories
  const fiction = await prisma.category.create({
    data: { name: 'Fiction', slug: 'fiction' },
  });
  const scienceTech = await prisma.category.create({
    data: { name: 'Science & Tech', slug: 'science-tech' },
  });
  const biography = await prisma.category.create({
    data: { name: 'Biography', slug: 'biography' },
  });
  const history = await prisma.category.create({
    data: { name: 'History', slug: 'history' },
  });
  const mystery = await prisma.category.create({
    data: { name: 'Mystery & Thriller', slug: 'mystery' },
  });

  console.log('Categories created successfully.');

  // 4. Create Books
  const booksData = [
    {
      title: 'The Midnight Library',
      author: 'Matt Haig',
      description: 'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived.',
      price: 14.99,
      imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&auto=format&fit=crop&q=60',
      stock: 12,
      categoryId: fiction.id,
    },
    {
      title: 'Klara and the Sun',
      author: 'Kazuo Ishiguro',
      description: 'A magnificent novel that offers a look at our changing world through the eyes of an Artificial Friend, exploring the fundamental question: what does it mean to love?',
      price: 16.99,
      imageUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=60',
      stock: 5,
      categoryId: fiction.id,
    },
    {
      title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      author: 'Robert C. Martin',
      description: 'Even bad code can function. But if code isn\'t clean, it can bring a development organization to its knees. This book is a must-read for any software engineer wishing to write better code.',
      price: 37.99,
      imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=60',
      stock: 2, // low stock alert!
      categoryId: scienceTech.id,
    },
    {
      title: 'Brief Answers to the Big Questions',
      author: 'Stephen Hawking',
      description: 'The legendary physicist\'s final book, offering his personal views on the greatest questions facing humanity, from God and the origin of the universe to artificial intelligence and space colonization.',
      price: 18.00,
      imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=60',
      stock: 8,
      categoryId: scienceTech.id,
    },
    {
      title: 'Steve Jobs',
      author: 'Walter Isaacson',
      description: 'Based on more than forty interviews with Steve Jobs conducted over two years, as well as interviews with more than a hundred family members, friends, adversaries, competitors, and colleagues.',
      price: 21.99,
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=60',
      stock: 10,
      categoryId: biography.id,
    },
    {
      title: 'Educated',
      author: 'Tara Westover',
      description: 'An unforgettable memoir about a young girl who, kept out of school, leaves her survivalist family and goes on to earn a PhD from Cambridge University.',
      price: 15.50,
      imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=60',
      stock: 1, // stock urgency!
      categoryId: biography.id,
    },
    {
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      description: 'Destined to become a modern classic, Sapiens explores how biology and history have defined us and enhanced our understanding of what it means to be "human".',
      price: 24.99,
      imageUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=600&auto=format&fit=crop&q=60',
      stock: 15,
      categoryId: history.id,
    },
    {
      title: 'The Guns of August',
      author: 'Barbara W. Tuchman',
      description: 'Pulitzer Prize-winning classic study of the outbreak of the First World War. It provides a brilliant narrative of the first month of the war, detailing the military strategy and decisions.',
      price: 19.95,
      imageUrl: 'https://images.unsplash.com/photo-1447069387593-a5de0862481e?w=600&auto=format&fit=crop&q=60',
      stock: 6,
      categoryId: history.id,
    },
    {
      title: 'The Silent Patient',
      author: 'Alex Michaelides',
      description: 'A shocking psychological thriller about a woman\'s act of violence against her husband, and the therapist obsessed with uncovering her motive.',
      price: 13.99,
      imageUrl: 'https://images.unsplash.com/photo-1509021436665-8f07dbf5bf1d?w=600&auto=format&fit=crop&q=60',
      stock: 20,
      categoryId: mystery.id,
    },
    {
      title: 'Gone Girl',
      author: 'Gillian Flynn',
      description: 'A toxic marriage reaches a breaking point on a couple\'s fifth wedding anniversary when the wife disappears and the husband becomes the prime suspect.',
      price: 12.99,
      imageUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&auto=format&fit=crop&q=60',
      stock: 2, // low stock alert!
      categoryId: mystery.id,
    },
  ];

  for (const book of booksData) {
    await prisma.book.create({
      data: book,
    });
  }

  console.log('Sample books created successfully.');
  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
