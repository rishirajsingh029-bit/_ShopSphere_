import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Seller from '../models/Seller.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import { slugify } from '../utils/helpers.js';

dotenv.config();

const categories = [
  { name: 'Electronics', slug: 'electronics', description: 'Gadgets and devices' },
  { name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories' },
  { name: 'Home & Kitchen', slug: 'home-kitchen', description: 'Home essentials' },
  { name: 'Books', slug: 'books', description: 'Books and stationery' },
  { name: 'Sports', slug: 'sports', description: 'Sports and fitness' },
  { name: 'Beauty', slug: 'beauty', description: 'Beauty and personal care' },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([
    User.deleteMany(), Seller.deleteMany(), Category.deleteMany(),
    Product.deleteMany(), Coupon.deleteMany(),
  ]);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@shopsphere.com',
    password: 'admin123',
    role: 'admin',
    isVerified: true,
  });

  const sellerUser = await User.create({
    name: 'Tech Store Owner',
    email: 'seller@shopsphere.com',
    password: 'seller123',
    role: 'seller',
    isVerified: true,
  });

  const customer = await User.create({
    name: 'John Customer',
    email: 'customer@shopsphere.com',
    password: 'customer123',
    role: 'customer',
    isVerified: true,
    addresses: [{
      fullName: 'John Customer',
      phone: '9876543210',
      street: '123 Main Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      isDefault: true,
    }],
  });

  const seller = await Seller.create({
    user: sellerUser._id,
    storeName: 'TechHub Store',
    storeDescription: 'Premium electronics and gadgets',
    businessEmail: 'seller@shopsphere.com',
    isApproved: true,
    isVerified: true,
  });

  sellerUser.sellerProfile = seller._id;
  await sellerUser.save();

  const createdCategories = await Category.insertMany(categories);

  const sampleProducts = [
    { name: 'Wireless Bluetooth Headphones', brand: 'SoundMax', price: 1999, stock: 50, category: 0, discount: 15 },
    { name: 'Running Shoes Black', brand: 'RunFast', price: 2499, stock: 30, category: 1, discount: 20 },
    { name: 'Smart Watch Pro', brand: 'TechFit', price: 4999, stock: 25, category: 0, discount: 10 },
    { name: 'Cotton T-Shirt Pack', brand: 'ComfortWear', price: 899, stock: 100, category: 1, discount: 0 },
    { name: 'Non-Stick Cookware Set', brand: 'KitchenPro', price: 3499, stock: 20, category: 2, discount: 25 },
    { name: 'Yoga Mat Premium', brand: 'FitLife', price: 1299, stock: 40, category: 4, discount: 10 },
    { name: 'Face Moisturizer SPF 30', brand: 'GlowSkin', price: 599, stock: 60, category: 5, discount: 5 },
    { name: 'Programming Python Book', brand: 'CodePress', price: 499, stock: 80, category: 3, discount: 0 },
    { name: 'Gaming Mouse RGB', brand: 'GamePro', price: 1499, stock: 45, category: 0, discount: 12 },
    { name: 'Leather Wallet', brand: 'UrbanStyle', price: 799, stock: 55, category: 1, discount: 0 },
    { name: 'LED Desk Lamp', brand: 'BrightHome', price: 1199, stock: 35, category: 2, discount: 15 },
    { name: 'Cricket Bat English Willow', brand: 'SportsKing', price: 2999, stock: 15, category: 4, discount: 8 },
  ];

  const products = sampleProducts.map((p, i) => ({
    name: p.name,
    slug: slugify(p.name) + '-' + i,
    description: `High quality ${p.name} from ${p.brand}. Perfect for everyday use with excellent customer reviews.`,
    category: createdCategories[p.category]._id,
    categoryName: createdCategories[p.category].name,
    price: p.price,
    discountPercent: p.discount,
    discountPrice: p.discount > 0 ? Math.round(p.price * (1 - p.discount / 100)) : 0,
    brand: p.brand,
    stock: p.stock,
    images: [`https://picsum.photos/seed/product${i}/400/400`],
    seller: seller._id,
    sellerName: seller.storeName,
    ratings: 3.5 + Math.random() * 1.5,
    numReviews: Math.floor(Math.random() * 50) + 5,
    soldCount: Math.floor(Math.random() * 200),
    isFeatured: i < 4,
    tags: [p.brand.toLowerCase(), createdCategories[p.category].slug],
    reviews: [
      { user: customer._id, name: 'John Customer', rating: 5, comment: 'Great quality and comfort!', isVerifiedPurchase: true },
      { user: admin._id, name: 'Admin User', rating: 4, comment: 'Good product, fast delivery.', isVerifiedPurchase: true },
    ],
  }));

  await Product.insertMany(products);

  await Coupon.create({
    code: 'WELCOME10',
    description: '10% off on first order',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 500,
    maxDiscount: 200,
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });

  await Coupon.create({
    code: 'FLAT100',
    description: 'Flat ₹100 off',
    discountType: 'fixed',
    discountValue: 100,
    minOrderAmount: 999,
    validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
  });

  console.log('Seed data created successfully!');
  console.log('Admin: admin@shopsphere.com / admin123');
  console.log('Seller: seller@shopsphere.com / seller123');
  console.log('Customer: customer@shopsphere.com / customer123');
  process.exit();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
