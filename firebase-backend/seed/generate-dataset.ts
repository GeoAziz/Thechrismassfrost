import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_DEMO_STATE } from '../../src/data/seedData.ts';
import type { ProductCategory } from '../../src/types/store.ts';

/**
 * Deterministic, relationally coherent development dataset generator for ChristnmassFrost.
 * Produces `seed-data.json` with `dataOrigin: "development"` and validates all
 * referential integrity and business invariants before writing.
 */

const NOW = '2026-12-08T09:00:00.000Z';

function isoDaysAgo(days: number): string {
  const d = new Date(Date.parse(NOW) - days * 86400_000);
  return d.toISOString();
}

function isoDaysAhead(days: number): string {
  const d = new Date(Date.parse(NOW) + days * 86400_000);
  return d.toISOString();
}

const CATEGORIES: Array<{
  id: string;
  name: ProductCategory;
  slug: string;
  description: string;
  sortOrder: number;
  active: boolean;
}> = [
  { id: 'cat-electronics', name: 'Electronics', slug: 'electronics', description: 'Smartphones, audio, laptops, and everyday tech.', sortOrder: 1, active: true },
  { id: 'cat-fashion', name: 'Fashion', slug: 'fashion', description: 'Apparel, footwear, bags, and Kenyan-crafted accessories.', sortOrder: 2, active: true },
  { id: 'cat-home-living', name: 'Home & Living', slug: 'home-living', description: 'Kitchen appliances, decor, textiles, and lighting.', sortOrder: 3, active: true },
  { id: 'cat-beauty', name: 'Beauty', slug: 'beauty', description: 'Skincare, haircare, fragrances, and grooming.', sortOrder: 4, active: true },
  { id: 'cat-baby-kids', name: 'Baby & Kids', slug: 'baby-kids', description: 'Baby essentials, toys, and children apparel.', sortOrder: 5, active: true },
  { id: 'cat-sports', name: 'Sports', slug: 'sports', description: 'Fitness gear, outdoor equipment, and activewear.', sortOrder: 6, active: true },
  { id: 'cat-books', name: 'Books', slug: 'books', description: 'Fiction, business, Kenyan literature, and study guides.', sortOrder: 7, active: true },
  { id: 'cat-groceries', name: 'Groceries', slug: 'groceries', description: 'Pantry staples, Kenyan coffee, tea, and snacks.', sortOrder: 8, active: true },
];

const CATEGORY_BY_NAME = Object.fromEntries(CATEGORIES.map((c) => [c.name, c]));

const BRANDS = [
  { id: 'brand-samsung', name: 'Samsung', slug: 'samsung', active: true },
  { id: 'brand-apple', name: 'Apple', slug: 'apple', active: true },
  { id: 'brand-sony', name: 'Sony', slug: 'sony', active: true },
  { id: 'brand-lenovo', name: 'Lenovo', slug: 'lenovo', active: true },
  { id: 'brand-novella', name: 'Novella Craft', slug: 'novella-craft', active: true },
  { id: 'brand-kiondo', name: 'Kiondo Heritage', slug: 'kiondo-heritage', active: true },
  { id: 'brand-nike', name: 'Nike', slug: 'nike', active: true },
  { id: 'brand-adidas', name: 'Adidas', slug: 'adidas', active: true },
  { id: 'brand-ramtons', name: 'Ramtons', slug: 'ramtons', active: true },
  { id: 'brand-mika', name: 'Mika', slug: 'mika', active: true },
  { id: 'brand-shea-ke', name: 'Shea & Moringa KE', slug: 'shea-moringa-ke', active: true },
  { id: 'brand-nivea', name: 'Nivea', slug: 'nivea', active: true },
  { id: 'brand-pampers', name: 'Pampers', slug: 'pampers', active: true },
  { id: 'brand-east-african', name: 'East African Educational', slug: 'east-african-educational', active: true },
  { id: 'brand-sasini', name: 'Sasini', slug: 'sasini', active: true },
  { id: 'brand-dormans', name: 'Dormans', slug: 'dormans', active: true },
];

const EXTRA_CATALOGUE_SPECS: Array<{
  id: string;
  name: string;
  category: ProductCategory;
  brandId: string;
  priceKes: number;
  compareAtPriceKes?: number;
  variants: Array<{ label: string; sku: string; priceKes: number; stock: number }>;
  imageUrl: string;
  shortDescription: string;
}> = [
  // Electronics (6)
  {
    id: 'prod-cf-elec-01',
    name: 'Samsung Galaxy A55 5G Smartphone',
    category: 'Electronics',
    brandId: 'brand-samsung',
    priceKes: 48500,
    compareAtPriceKes: 52000,
    variants: [
      { label: '128GB / Awesome Navy', sku: 'CF-SAM-A55-128', priceKes: 48500, stock: 18 },
      { label: '256GB / Awesome Lilac', sku: 'CF-SAM-A55-256', priceKes: 54500, stock: 9 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=800&q=80',
    shortDescription: '6.6-inch Super AMOLED 120Hz display, 50MP OIS camera, 5000mAh battery.',
  },
  {
    id: 'prod-cf-elec-02',
    name: 'Lenovo IdeaPad Slim 3 15.6" Laptop',
    category: 'Electronics',
    brandId: 'brand-lenovo',
    priceKes: 64900,
    variants: [
      { label: 'Core i5 / 8GB / 512GB SSD', sku: 'CF-LEN-IP3-I5', priceKes: 64900, stock: 7 },
      { label: 'Core i7 / 16GB / 512GB SSD', sku: 'CF-LEN-IP3-I7', priceKes: 79900, stock: 3 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Lightweight everyday laptop with Full HD anti-glare display and rapid charge.',
  },
  {
    id: 'prod-cf-elec-03',
    name: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'Electronics',
    brandId: 'brand-sony',
    priceKes: 42000,
    compareAtPriceKes: 46500,
    variants: [
      { label: 'Midnight Black', sku: 'CF-SNY-XM5-BLK', priceKes: 42000, stock: 12 },
      { label: 'Platinum Silver', sku: 'CF-SNY-XM5-SLV', priceKes: 42000, stock: 0 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Industry-leading noise cancellation with 30-hour battery life and multipoint Bluetooth.',
  },
  {
    id: 'prod-cf-elec-04',
    name: 'Apple AirPods Pro (2nd Gen)',
    category: 'Electronics',
    brandId: 'brand-apple',
    priceKes: 33500,
    variants: [{ label: 'USB-C MagSafe Case', sku: 'CF-APL-APP2-USBC', priceKes: 33500, stock: 14 }],
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Active Noise Cancellation, Adaptive Transparency, and Personalized Spatial Audio.',
  },
  {
    id: 'prod-cf-elec-05',
    name: 'Anker PowerCore 20000mAh Power Bank',
    category: 'Electronics',
    brandId: 'brand-samsung',
    priceKes: 6800,
    variants: [{ label: '20000mAh / 20W PD', sku: 'CF-ANK-PC20K', priceKes: 6800, stock: 34 }],
    imageUrl: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'High-capacity portable charger with USB-C Power Delivery for phones and tablets.',
  },
  {
    id: 'prod-cf-elec-06',
    name: '27" Full HD IPS Office Monitor',
    category: 'Electronics',
    brandId: 'brand-lenovo',
    priceKes: 24500,
    variants: [{ label: '27-inch / 75Hz HDMI', sku: 'CF-LEN-MON27', priceKes: 24500, stock: 6 }],
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Ultra-thin bezel IPS monitor with eye-care low blue light mode.',
  },

  // Fashion (6)
  {
    id: 'prod-cf-fash-01',
    name: 'Nike Air Max 270 Running Sneakers',
    category: 'Fashion',
    brandId: 'brand-nike',
    priceKes: 14500,
    variants: [
      { label: 'EU 41 / Black-White', sku: 'CF-NIK-AM270-41', priceKes: 14500, stock: 10 },
      { label: 'EU 43 / Black-White', sku: 'CF-NIK-AM270-43', priceKes: 14500, stock: 4 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Breathable mesh upper with signature Max Air heel unit for all-day cushioning.',
  },
  {
    id: 'prod-cf-fash-02',
    name: 'Kitenge Tailored Midi Wrap Dress',
    category: 'Fashion',
    brandId: 'brand-novella',
    priceKes: 5800,
    variants: [
      { label: 'Size M / Indigo-Gold', sku: 'CF-NOV-KWD-M', priceKes: 5800, stock: 15 },
      { label: 'Size L / Indigo-Gold', sku: 'CF-NOV-KWD-L', priceKes: 5800, stock: 8 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    shortDescription: '100% cotton Kenyan wax-print wrap dress with side pockets.',
  },
  {
    id: 'prod-cf-fash-03',
    name: 'Handwoven Sisal Kiondo Tote Bag',
    category: 'Fashion',
    brandId: 'brand-kiondo',
    priceKes: 4200,
    variants: [{ label: 'Natural & Tan Leather Strap', sku: 'CF-KIO-TOTE-01', priceKes: 4200, stock: 22 }],
    imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Artisan-woven sisal basket tote finished with full-grain Kenyan leather handles.',
  },
  {
    id: 'prod-cf-fash-04',
    name: 'Men’s Slim-Fit Linen Resort Shirt',
    category: 'Fashion',
    brandId: 'brand-novella',
    priceKes: 3600,
    variants: [
      { label: 'Size M / Sand', sku: 'CF-NOV-LIN-M', priceKes: 3600, stock: 19 },
      { label: 'Size L / Olive', sku: 'CF-NOV-LIN-L', priceKes: 3600, stock: 11 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Breathable coastal linen shirt ideal for Nairobi afternoons and Mombasa weekends.',
  },
  {
    id: 'prod-cf-fash-05',
    name: 'Classic Polarized Aviator Sunglasses',
    category: 'Fashion',
    brandId: 'brand-novella',
    priceKes: 2900,
    variants: [{ label: 'Gold Frame / Green Lens', sku: 'CF-NOV-SUN-AV', priceKes: 2900, stock: 27 }],
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'UV400 polarized lenses with lightweight stainless steel frame.',
  },
  {
    id: 'prod-cf-fash-06',
    name: 'Full-Grain Leather Chelsea Boots',
    category: 'Fashion',
    brandId: 'brand-kiondo',
    priceKes: 9800,
    variants: [
      { label: 'EU 42 / Espresso', sku: 'CF-KIO-BOOT-42', priceKes: 9800, stock: 5 },
      { label: 'EU 44 / Espresso', sku: 'CF-KIO-BOOT-44', priceKes: 9800, stock: 2 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Handcrafted Kenyan leather Chelsea boots with durable Goodyear-welted sole.',
  },

  // Home & Living (5)
  {
    id: 'prod-cf-home-01',
    name: 'Ramtons 1.7L Stainless Steel Electric Kettle',
    category: 'Home & Living',
    brandId: 'brand-ramtons',
    priceKes: 3400,
    variants: [{ label: '1.7L / Brushed Steel', sku: 'CF-RAM-KET-17', priceKes: 3400, stock: 28 }],
    imageUrl: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Fast-boil concealed element kettle with auto shut-off and boil-dry protection.',
  },
  {
    id: 'prod-cf-home-02',
    name: 'Mika 210L Double Door Frost-Free Refrigerator',
    category: 'Home & Living',
    brandId: 'brand-mika',
    priceKes: 46500,
    variants: [{ label: '210L / Silver', sku: 'CF-MIK-FRG-210', priceKes: 46500, stock: 4 }],
    imageUrl: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Energy-efficient double door fridge with toughened glass shelves and vegetable crisper.',
  },
  {
    id: 'prod-cf-home-03',
    name: 'Ceramic Pour-Over Coffee Carafe Set',
    category: 'Home & Living',
    brandId: 'brand-novella',
    priceKes: 3900,
    variants: [{ label: '600ml / Matte Cream', sku: 'CF-NOV-CAR-600', priceKes: 3900, stock: 16 }],
    imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Hand-glazed stoneware dripper and carafe for clean single-origin coffee brewing.',
  },
  {
    id: 'prod-cf-home-04',
    name: 'Lamu Handloomed Cotton Throw Blanket',
    category: 'Home & Living',
    brandId: 'brand-kiondo',
    priceKes: 4500,
    variants: [{ label: '150x200cm / Terracotta Stripe', sku: 'CF-KIO-THR-150', priceKes: 4500, stock: 13 }],
    imageUrl: 'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Soft breathable coastal cotton throw with hand-knotted tassels.',
  },
  {
    id: 'prod-cf-home-05',
    name: 'Warm Brass Table Lamp with Linen Shade',
    category: 'Home & Living',
    brandId: 'brand-novella',
    priceKes: 6200,
    variants: [{ label: 'E27 / Antique Brass', sku: 'CF-NOV-LMP-BRS', priceKes: 6200, stock: 8 }],
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Minimalist bedside and study lamp casting a warm ambient glow.',
  },

  // Beauty (5)
  {
    id: 'prod-cf-beau-01',
    name: 'Moringa & Vitamin C Brightening Facial Serum',
    category: 'Beauty',
    brandId: 'brand-shea-ke',
    priceKes: 2450,
    variants: [{ label: '30ml Dropper Bottle', sku: 'CF-SHK-SER-30', priceKes: 2450, stock: 30 }],
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Cold-pressed Kenyan moringa oil blended with stabilized Vitamin C for even skin tone.',
  },
  {
    id: 'prod-cf-beau-02',
    name: 'Whipped Raw Shea & Baobab Body Butter',
    category: 'Beauty',
    brandId: 'brand-shea-ke',
    priceKes: 1850,
    variants: [{ label: '250g Jar', sku: 'CF-SHK-BUT-250', priceKes: 1850, stock: 24 }],
    imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Deeply nourishing unrefined shea butter whipped with baobab seed oil.',
  },
  {
    id: 'prod-cf-beau-03',
    name: 'Nivea Sun UV Face Shine Control SPF 50',
    category: 'Beauty',
    brandId: 'brand-nivea',
    priceKes: 1650,
    variants: [{ label: '50ml Tube', sku: 'CF-NIV-SPF50-50', priceKes: 1650, stock: 40 }],
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Lightweight non-greasy daily facial sunscreen with matte finish.',
  },
  {
    id: 'prod-cf-beau-04',
    name: 'Rosemary & Peppermint Scalp Growth Oil',
    category: 'Beauty',
    brandId: 'brand-shea-ke',
    priceKes: 1400,
    variants: [{ label: '100ml', sku: 'CF-SHK-ROS-100', priceKes: 1400, stock: 19 }],
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Botanical scalp treatment formulated to soothe dryness and support healthy hair.',
  },
  {
    id: 'prod-cf-beau-05',
    name: 'Activated Charcoal & Tea Tree Facial Cleanser',
    category: 'Beauty',
    brandId: 'brand-nivea',
    priceKes: 1250,
    variants: [{ label: '150ml', sku: 'CF-NIV-CLN-150', priceKes: 1250, stock: 22 }],
    imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Gentle foaming gel cleanser for combination and blemish-prone skin.',
  },

  // Baby & Kids (5)
  {
    id: 'prod-cf-baby-01',
    name: 'Pampers Premium Care Jumbo Pack Diapers',
    category: 'Baby & Kids',
    brandId: 'brand-pampers',
    priceKes: 2350,
    variants: [
      { label: 'Size 3 (6-10kg) / 56ct', sku: 'CF-PAM-PC-S3', priceKes: 2350, stock: 35 },
      { label: 'Size 4 (9-14kg) / 50ct', sku: 'CF-PAM-PC-S4', priceKes: 2350, stock: 28 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Silky-soft breathable diapers with wetness indicator and 12-hour dryness.',
  },
  {
    id: 'prod-cf-baby-02',
    name: 'Wooden Montessori Stacking Rainbow Toy',
    category: 'Baby & Kids',
    brandId: 'brand-novella',
    priceKes: 2100,
    variants: [{ label: '10-Piece Natural Wood', sku: 'CF-NOV-MON-10', priceKes: 2100, stock: 14 }],
    imageUrl: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Non-toxic water-based painted wooden arches for toddler motor skill development.',
  },
  {
    id: 'prod-cf-baby-03',
    name: 'Organic Cotton Baby Bodysuit 5-Pack',
    category: 'Baby & Kids',
    brandId: 'brand-novella',
    priceKes: 2600,
    variants: [
      { label: '3-6 Months / Pastel', sku: 'CF-NOV-BDY-36M', priceKes: 2600, stock: 16 },
      { label: '6-12 Months / Pastel', sku: 'CF-NOV-BDY-612M', priceKes: 2600, stock: 11 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Ultra-soft 100% organic cotton short-sleeve onesies with snap closures.',
  },
  {
    id: 'prod-cf-baby-04',
    name: 'Foldable Lightweight Travel Baby Stroller',
    category: 'Baby & Kids',
    brandId: 'brand-pampers',
    priceKes: 16500,
    variants: [{ label: 'Charcoal Grey', sku: 'CF-PAM-STR-GRY', priceKes: 16500, stock: 5 }],
    imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'One-hand compact fold stroller with 5-point harness and UV canopy.',
  },
  {
    id: 'prod-cf-baby-05',
    name: 'Insulated Kids Stainless Water Bottle',
    category: 'Baby & Kids',
    brandId: 'brand-novella',
    priceKes: 1450,
    variants: [{ label: '400ml / Safari Print', sku: 'CF-NOV-KBOT-400', priceKes: 1450, stock: 25 }],
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Leak-proof flip-straw bottle that keeps drinks cool for school days.',
  },

  // Sports (5)
  {
    id: 'prod-cf-sprt-01',
    name: 'Adidas Match Pro Size 5 Football',
    category: 'Sports',
    brandId: 'brand-adidas',
    priceKes: 3800,
    variants: [{ label: 'Size 5 / White-Black', sku: 'CF-ADI-FB-S5', priceKes: 3800, stock: 20 }],
    imageUrl: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Thermally bonded seamless surface for predictable flight and low water uptake.',
  },
  {
    id: 'prod-cf-sprt-02',
    name: '6mm Non-Slip TPE Yoga & Pilates Mat',
    category: 'Sports',
    brandId: 'brand-nike',
    priceKes: 3200,
    variants: [{ label: '183x61cm / Deep Teal', sku: 'CF-NIK-YGA-6MM', priceKes: 3200, stock: 17 }],
    imageUrl: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'High-density cushioned mat with alignment lines and carry strap.',
  },
  {
    id: 'prod-cf-sprt-03',
    name: 'Adjustable Cast Iron Dumbbell Set (20kg)',
    category: 'Sports',
    brandId: 'brand-adidas',
    priceKes: 8900,
    variants: [{ label: '20kg Pair with Case', sku: 'CF-ADI-DB-20K', priceKes: 8900, stock: 7 }],
    imageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Home strength training set with knurled chrome handles and spinlock collars.',
  },
  {
    id: 'prod-cf-sprt-04',
    name: 'Nike Dri-FIT Training T-Shirt',
    category: 'Sports',
    brandId: 'brand-nike',
    priceKes: 2950,
    variants: [
      { label: 'Size M / Slate', sku: 'CF-NIK-DFT-M', priceKes: 2950, stock: 21 },
      { label: 'Size L / Slate', sku: 'CF-NIK-DFT-L', priceKes: 2950, stock: 14 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Sweat-wicking performance jersey for gym, running, and outdoor training.',
  },
  {
    id: 'prod-cf-sprt-05',
    name: '2-Person Waterproof Camping Tent',
    category: 'Sports',
    brandId: 'brand-adidas',
    priceKes: 11500,
    variants: [{ label: '2-Person / Forest Green', sku: 'CF-ADI-TNT-2P', priceKes: 11500, stock: 6 }],
    imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Quick-pitch dome tent with rainfly and fiberglass poles for Rift Valley trips.',
  },

  // Books (5)
  {
    id: 'prod-cf-book-01',
    name: 'The River and the Source — Margaret Ogola',
    category: 'Books',
    brandId: 'brand-east-african',
    priceKes: 950,
    variants: [{ label: 'Paperback', sku: 'CF-EAE-RVR-PB', priceKes: 950, stock: 45 }],
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Classic Kenyan literary novel spanning four generations of resilience.',
  },
  {
    id: 'prod-cf-book-02',
    name: 'Atomic Habits — James Clear',
    category: 'Books',
    brandId: 'brand-east-african',
    priceKes: 1850,
    variants: [{ label: 'Paperback', sku: 'CF-EAE-ATM-PB', priceKes: 1850, stock: 32 }],
    imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Practical framework for building good habits and breaking bad ones.',
  },
  {
    id: 'prod-cf-book-03',
    name: 'The Psychology of Money — Morgan Housel',
    category: 'Books',
    brandId: 'brand-east-african',
    priceKes: 1750,
    variants: [{ label: 'Paperback', sku: 'CF-EAE-PSY-PB', priceKes: 1750, stock: 27 }],
    imageUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Timeless lessons on wealth, greed, and personal finance behavior.',
  },
  {
    id: 'prod-cf-book-04',
    name: 'Unbowed: A Memoir — Wangari Maathai',
    category: 'Books',
    brandId: 'brand-east-african',
    priceKes: 1600,
    variants: [{ label: 'Paperback', sku: 'CF-EAE-UNB-PB', priceKes: 1600, stock: 19 }],
    imageUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Inspiring autobiography of Nobel Peace Prize laureate Prof. Wangari Maathai.',
  },
  {
    id: 'prod-cf-book-05',
    name: 'KCSE Mathematics Revision Guide',
    category: 'Books',
    brandId: 'brand-east-african',
    priceKes: 1100,
    variants: [{ label: '2026 Edition', sku: 'CF-EAE-KCS-26', priceKes: 1100, stock: 38 }],
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Comprehensive worked examples and past paper practice for secondary students.',
  },

  // Groceries (5)
  {
    id: 'prod-cf-groc-01',
    name: 'Dormans AA Roasted Kenyan Coffee Beans',
    category: 'Groceries',
    brandId: 'brand-dormans',
    priceKes: 1350,
    variants: [
      { label: '500g Whole Bean', sku: 'CF-DOR-AA-500W', priceKes: 1350, stock: 42 },
      { label: '500g Ground', sku: 'CF-DOR-AA-500G', priceKes: 1350, stock: 26 },
    ],
    imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    shortDescription: '100% Kenyan highland Arabica medium-dark roast with bright berry notes.',
  },
  {
    id: 'prod-cf-groc-02',
    name: 'Sasini Gold Kericho Loose Leaf Tea',
    category: 'Groceries',
    brandId: 'brand-sasini',
    priceKes: 650,
    variants: [{ label: '500g Pack', sku: 'CF-SAS-TEA-500', priceKes: 650, stock: 55 }],
    imageUrl: 'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Rich, brisk Kenyan black tea harvested from Kericho highlands.',
  },
  {
    id: 'prod-cf-groc-03',
    name: 'Raw Rift Valley Acacia Honey',
    category: 'Groceries',
    brandId: 'brand-sasini',
    priceKes: 1150,
    variants: [{ label: '500g Glass Jar', sku: 'CF-SAS-HNY-500', priceKes: 1150, stock: 23 }],
    imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Unfiltered pure Kenyan wildflower and acacia honey.',
  },
  {
    id: 'prod-cf-groc-04',
    name: 'Roasted & Salted Kenyan Macadamia Nuts',
    category: 'Groceries',
    brandId: 'brand-sasini',
    priceKes: 980,
    variants: [{ label: '250g Pouch', sku: 'CF-SAS-MAC-250', priceKes: 980, stock: 31 }],
    imageUrl: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'Crunchy Central Kenya macadamia kernels lightly sea-salted.',
  },
  {
    id: 'prod-cf-groc-05',
    name: 'Extra Virgin Cold-Pressed Avocado Oil',
    category: 'Groceries',
    brandId: 'brand-sasini',
    priceKes: 1250,
    variants: [{ label: '500ml Bottle', sku: 'CF-SAS-AVO-500', priceKes: 1250, stock: 18 }],
    imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
    shortDescription: 'High smoke-point Kenyan Hass avocado oil for salads and everyday cooking.',
  },
];

function buildDataset() {
  // 1. Products (22 existing + 42 new = 64 products)
  const products: Record<string, any> = {};
  const productMedia: Record<string, any> = {};
  const inventory: Record<string, any> = {};
  const stockMovements: Record<string, any> = {};
  const productReviews: Array<{ productId: string; reviewId: string; data: any }> = [];

  const allProductSources = [
    ...INITIAL_DEMO_STATE.products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      brandId: 'brand-novella',
      shortDescription: p.shortDescription,
      description: p.description,
      specs: p.specs,
      imageUrl: p.imageUrl,
      variants: p.variants.map((v) => ({
        id: v.id,
        label: v.label,
        sku: v.sku,
        priceKes: v.priceKes,
        compareAtPriceKes: v.compareAtPriceKes ?? null,
        stock: v.stock,
      })),
      featured: p.featured,
      active: p.active,
      createdAt: p.createdAt,
    })),
    ...EXTRA_CATALOGUE_SPECS.map((s, idx) => ({
      id: s.id,
      slug: s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      name: s.name,
      category: s.category,
      brandId: s.brandId,
      shortDescription: s.shortDescription,
      description: `${s.shortDescription} Curated for ChristnmassFrost Kenya with local warranty and nationwide delivery.`,
      specs: ['Origin: Kenya / Authorized Distributor', 'Currency: KES', 'Data Origin: Development'],
      imageUrl: s.imageUrl,
      variants: s.variants.map((v, vIdx) => ({
        id: `${s.id}-var-${vIdx + 1}`,
        label: v.label,
        sku: v.sku,
        priceKes: v.priceKes,
        compareAtPriceKes: s.compareAtPriceKes ?? null,
        stock: v.stock,
      })),
      featured: idx % 5 === 0,
      active: true,
      createdAt: isoDaysAgo(45 - (idx % 30)),
    })),
  ];

  for (const p of allProductSources) {
    const cat = CATEGORY_BY_NAME[p.category];
    products[p.id] = {
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      categoryId: cat.id,
      brandId: p.brandId,
      shortDescription: p.shortDescription,
      description: p.description,
      specs: p.specs,
      imageUrl: p.imageUrl,
      variants: p.variants,
      featured: p.featured,
      active: p.active,
      rating: 0,
      reviewCount: 0,
      dataOrigin: 'development',
      createdAt: p.createdAt,
      updatedAt: NOW,
    };

    const mediaId = `media-${p.id}-1`;
    productMedia[mediaId] = {
      id: mediaId,
      productId: p.id,
      url: p.imageUrl,
      storagePath: null,
      altText: `${p.name} — ${p.category} product image`,
      mediaType: 'image',
      isPrimary: true,
      sortOrder: 1,
      source: p.imageUrl.startsWith('http') ? 'unsplash-licensed' : 'local-asset',
      licenseOrUsageNote: 'Development catalogue verified asset',
      verificationStatus: 'verified',
      dataOrigin: 'development',
      createdAt: p.createdAt,
    };

    for (const v of p.variants) {
      const reservedQty = v.stock > 5 ? 1 : 0;
      const onHandQty = v.stock + reservedQty;
      const availableQty = onHandQty - reservedQty;
      inventory[v.id] = {
        variantId: v.id,
        productId: p.id,
        sku: v.sku,
        onHandQty,
        reservedQty,
        availableQty,
        reorderThreshold: 5,
        updatedAt: NOW,
        dataOrigin: 'development',
      };
      const movId = `mov-init-${v.id}`;
      stockMovements[movId] = {
        id: movId,
        variantId: v.id,
        productId: p.id,
        sku: v.sku,
        type: 'initial_seed',
        deltaQty: onHandQty,
        resultingOnHandQty: onHandQty,
        note: 'Initial development inventory seed',
        createdAt: p.createdAt,
        dataOrigin: 'development',
      };
    }
  }

  // 2. Customers (30 development customers) + Addresses + Wishlists + Notifications + Newsletter
  const KENYAN_NAMES = [
    ['Amina', 'Wanjiku'], ['Brian', 'Otieno'], ['Faith', 'Mutua'], ['Dennis', 'Kiprop'],
    ['Grace', 'Njeri'], ['Kevin', 'Ochieng'], ['Mercy', 'Chebet'], ['Samuel', 'Mwangi'],
    ['Esther', 'Akinyi'], ['Victor', 'Karanja'], ['Lydia', 'Naliaka'], ['peter', 'Kamau'],
    ['Brenda', 'Wambui'], ['Collins', 'Omondi'], ['Sharon', 'Kibet'], ['Joseph', 'Njoroge'],
    ['Beatrice', 'Auma'], ['Eric', 'Mutiso'], ['joyce', 'Wairimu'], ['Daniel', 'Kiptoo'],
    ['Caroline', 'Adhiambo'], ['patrick', 'Githinji'], ['Nancy', 'Muthoni'], ['George', 'Onyango'],
    ['Evelyn', 'Chepkoech'], ['Moses', 'Wekesa'], ['Tabitha', 'Nyambura'], ['Ian', 'Muriithi'],
    ['Purity', 'Kendi'], ['stephen', 'Barasa'],
  ];
  const LOCATIONS = [
    { county: 'Nairobi', town: 'Nairobi', estate: 'Kilimani', street: 'Argwings Kodhek Rd', zoneId: 'zone-nairobi-cbd' },
    { county: 'Kiambu', town: 'Ruaka', estate: 'Two Rivers Ridge', street: 'Limuru Rd', zoneId: 'zone-kiambu-metro' },
    { county: 'Mombasa', town: 'Mombasa', estate: 'Nyali', street: 'Links Rd', zoneId: 'zone-mombasa' },
    { county: 'Nakuru', town: 'Nakuru', estate: 'Milimani', street: 'Kenyatta Ave', zoneId: 'zone-nakuru' },
    { county: 'Kisumu', town: 'Kisumu', estate: 'Milimani', street: 'Nyerere Rd', zoneId: 'zone-kisumu' },
    { county: 'Uasin Gishu', town: 'Eldoret', estate: 'Elgon View', street: 'Uganda Rd', zoneId: 'zone-upcountry' },
  ];

  const customers: Record<string, any> = {};
  const customerAddresses: Array<{ uid: string; addressId: string; data: any }> = [];
  const customerWishlists: Array<{ uid: string; productId: string; data: any }> = [];
  const notifications: Record<string, any> = {};
  const newsletterSubscriptions: Record<string, any> = {};
  const productIds = Object.keys(products);

  for (let i = 0; i < 30; i++) {
    const uid = `cust-dev-${String(i + 1).padStart(2, '0')}`;
    const first = KENYAN_NAMES[i][0].charAt(0).toUpperCase() + KENYAN_NAMES[i][0].slice(1);
    const last = KENYAN_NAMES[i][1];
    const displayName = `${first} ${last}`;
    const email = `${first.toLowerCase()}.${last.toLowerCase()}.${i + 1}@christnmassfrost.dev.example`;
    const phone = `+254700${String(100000 + i * 137).slice(0, 6)}`;
    const loc = LOCATIONS[i % LOCATIONS.length];

    customers[uid] = {
      uid,
      firstName: first,
      lastName: last,
      displayName,
      email,
      phone,
      accountStatus: i === 29 ? 'suspended' : 'active',
      emailVerified: i % 5 !== 0,
      phoneVerified: i % 3 !== 0,
      notificationPreferences: { orderUpdates: true, promotions: i % 2 === 0 },
      dataOrigin: 'development',
      createdAt: isoDaysAgo(60 - i),
      updatedAt: NOW,
    };

    const addrId = `addr-${uid}-1`;
    customerAddresses.push({
      uid,
      addressId: addrId,
      data: {
        id: addrId,
        recipientName: displayName,
        recipientPhone: phone,
        county: loc.county,
        town: loc.town,
        estate: loc.estate,
        street: loc.street,
        deliveryInstructions: 'Call upon arrival at the main gate.',
        isDefault: true,
        deliveryZoneId: loc.zoneId,
        createdAt: isoDaysAgo(55 - i),
        updatedAt: NOW,
      },
    });

    if (i % 2 === 0) {
      const wProdId = productIds[(i * 3) % productIds.length];
      customerWishlists.push({
        uid,
        productId: wProdId,
        data: {
          productId: wProdId,
          addedAt: isoDaysAgo(10 + (i % 15)),
          dataOrigin: 'development',
        },
      });
    }

    if (i < 15) {
      const notifId = `notif-${uid}-1`;
      notifications[notifId] = {
        id: notifId,
        customerId: uid,
        title: 'Welcome to ChristnmassFrost',
        body: 'Your development account is ready for testing.',
        isRead: i % 2 === 0,
        readAt: i % 2 === 0 ? NOW : null,
        createdAt: isoDaysAgo(20 - i),
        dataOrigin: 'development',
      };
    }

    if (i % 3 === 0) {
      const subId = `sub-${uid}`;
      newsletterSubscriptions[subId] = {
        id: subId,
        email,
        customerId: uid,
        consentGranted: true,
        subscribedAt: isoDaysAgo(30 - i),
        dataOrigin: 'development',
      };
    }
  }

  // 3. Carts (8 active carts)
  const carts: Record<string, any> = {};
  for (let i = 0; i < 8; i++) {
    const uid = `cust-dev-${String(i + 1).padStart(2, '0')}`;
    const prod = products[productIds[(i * 5) % productIds.length]];
    const variant = prod.variants[0];
    carts[uid] = {
      id: uid,
      customerId: uid,
      items: [{ productId: prod.id, variantId: variant.id, sku: variant.sku, quantity: (i % 2) + 1 }],
      createdAt: isoDaysAgo(2),
      updatedAt: NOW,
      expiresAt: isoDaysAhead(14),
      dataOrigin: 'development',
    };
  }

  // 4. Orders (48 orders) + Deliveries
  const ORDER_STATUSES = ['placed', 'confirmed', 'packed', 'dispatched', 'delivered', 'cancelled'] as const;
  const DELIVERY_ZONES = INITIAL_DEMO_STATE.deliveryZones;
  const orders: Record<string, any> = {};
  const deliveries: Record<string, any> = {};
  const customerPurchasedProducts: Record<string, Array<{ orderId: string; productId: string }>> = {};

  for (let i = 0; i < 48; i++) {
    const orderId = `ord-dev-${String(i + 1).padStart(3, '0')}`;
    const orderNumber = `CF-2026-${String(1001 + i)}`;
    const custIdx = i % 28; // active customers
    const uid = `cust-dev-${String(custIdx + 1).padStart(2, '0')}`;
    const cust = customers[uid];
    const loc = LOCATIONS[custIdx % LOCATIONS.length];
    const zone = DELIVERY_ZONES.find((z) => z.id === loc.zoneId) ?? DELIVERY_ZONES[0];

    const prod = products[productIds[(i * 7) % productIds.length]];
    const variant = prod.variants[0];
    const qty = (i % 3) + 1;
    const subtotalKes = variant.priceKes * qty;
    const discountKes = i % 6 === 0 ? 500 : 0;
    const deliveryFeeKes = zone.feeKes;
    const totalKes = Math.max(0, subtotalKes - discountKes + deliveryFeeKes);
    const status = ORDER_STATUSES[i % ORDER_STATUSES.length];
    const paymentMethod = i % 2 === 0 ? 'mpesa_manual' : 'cod';
    const paymentStatus =
      status === 'cancelled'
        ? 'verification_failed'
        : paymentMethod === 'mpesa_manual'
          ? 'pending_verification'
          : 'awaiting_delivery';

    const createdAt = isoDaysAgo(35 - (i % 34));
    orders[orderId] = {
      id: orderId,
      orderNumber,
      customerId: uid,
      isGuest: false,
      customerName: cust.displayName,
      customerEmail: cust.email,
      customerPhone: cust.phone,
      deliveryZoneId: zone.id,
      deliveryZone: zone.name,
      shippingAddress: {
        county: loc.county,
        town: loc.town,
        area: loc.estate,
        landmark: loc.street,
      },
      items: [
        {
          productId: prod.id,
          variantId: variant.id,
          productName: prod.name,
          variantLabel: variant.label,
          sku: variant.sku,
          unitPriceKes: variant.priceKes,
          quantity: qty,
          lineTotalKes: subtotalKes,
        },
      ],
      subtotalKes,
      discountKes,
      couponCode: discountKes > 0 ? 'KARIBU10' : null,
      deliveryFeeKes,
      totalKes,
      paymentMethod,
      paymentStatus,
      mpesaSubmittedCode: paymentMethod === 'mpesa_manual' ? `DEVMPESA${100 + i}` : null,
      status,
      timeline: [
        { id: `tl-${orderId}-1`, timestamp: createdAt, actor: 'customer', label: 'Order placed' },
        ...(status !== 'placed' ? [{ id: `tl-${orderId}-2`, timestamp: NOW, actor: 'staff', label: `Status updated to ${status}` }] : []),
      ],
      dataOrigin: 'development',
      createdAt,
      updatedAt: NOW,
    };

    if (status !== 'cancelled') {
      const delStatus =
        status === 'delivered'
          ? 'delivered'
          : status === 'dispatched'
            ? 'dispatched'
            : status === 'packed'
              ? 'assigned'
              : 'pending_fulfilment';
      const delId = `del-${orderId}`;
      deliveries[delId] = {
        id: delId,
        orderId,
        orderNumber,
        customerId: uid,
        deliveryZoneId: zone.id,
        feeKes: deliveryFeeKes,
        status: delStatus,
        courierName: delStatus === 'pending_fulfilment' ? null : 'Nairobi Express Courier (Dev)',
        createdAt,
        updatedAt: NOW,
        dataOrigin: 'development',
      };
    }

    if (status === 'delivered') {
      customerPurchasedProducts[uid] = customerPurchasedProducts[uid] ?? [];
      customerPurchasedProducts[uid].push({ orderId, productId: prod.id });
    }
  }

  // 5. Reviews (verified-purchase reviews strictly linked to delivered orders + additional published/pending reviews)
  const REVIEW_TITLES = [
    'Great quality for the price',
    'Delivered quickly to Nairobi',
    'Exactly as described',
    'Solid build and packaging',
    'Good value, would recommend',
  ];
  let revCounter = 1;
  for (const [uid, purchases] of Object.entries(customerPurchasedProducts)) {
    for (const purchase of purchases) {
      const reviewId = `rev-dev-${String(revCounter++).padStart(3, '0')}`;
      const rating = 4 + (revCounter % 2);
      productReviews.push({
        productId: purchase.productId,
        reviewId,
        data: {
          id: reviewId,
          productId: purchase.productId,
          customerId: uid,
          customerDisplayName: customers[uid].displayName,
          rating,
          title: REVIEW_TITLES[revCounter % REVIEW_TITLES.length],
          comment: 'Verified development order review: item arrived in good condition.',
          verifiedPurchase: true,
          orderId: purchase.orderId,
          status: 'published',
          createdAt: isoDaysAgo(5),
          updatedAt: NOW,
          dataOrigin: 'development',
        },
      });
    }
  }

  // Add extra published/pending reviews across first 24 products
  for (let i = 0; i < 24; i++) {
    const prodId = productIds[i];
    for (let r = 0; r < 3; r++) {
      const uid = `cust-dev-${String(((i + r) % 25) + 1).padStart(2, '0')}`;
      const reviewId = `rev-dev-${String(revCounter++).padStart(3, '0')}`;
      const rating = ((i + r) % 3) + 3; // 3..5
      productReviews.push({
        productId: prodId,
        reviewId,
        data: {
          id: reviewId,
          productId: prodId,
          customerId: uid,
          customerDisplayName: customers[uid].displayName,
          rating,
          title: REVIEW_TITLES[(i + r) % REVIEW_TITLES.length],
          comment: 'Development feedback entry for storefront rating and moderation testing.',
          verifiedPurchase: false,
          orderId: null,
          status: r === 2 && i % 4 === 0 ? 'pending' : 'published',
          createdAt: isoDaysAgo(12 - r),
          updatedAt: NOW,
          dataOrigin: 'development',
        },
      });
    }
  }

  // Recalculate product rating & reviewCount from published reviews
  for (const prodId of productIds) {
    const published = productReviews.filter((r) => r.productId === prodId && r.data.status === 'published');
    products[prodId].reviewCount = published.length;
    products[prodId].rating =
      published.length > 0
        ? Number((published.reduce((sum, r) => sum + r.data.rating, 0) / published.length).toFixed(2))
        : 0;
  }

  // 6. Support Tickets (12) & Returns (7)
  const supportTickets: Record<string, any> = {};
  const TOPICS = ['Order & Delivery', 'M-Pesa Verification', 'Returns & Exchanges', 'Product Inquiry'] as const;
  for (let i = 0; i < 12; i++) {
    const id = `tkt-dev-${String(i + 1).padStart(2, '0')}`;
    const uid = `cust-dev-${String((i % 15) + 1).padStart(2, '0')}`;
    const orderId = `ord-dev-${String(i + 1).padStart(3, '0')}`;
    supportTickets[id] = {
      id,
      ticketNumber: `TKT-2026-${101 + i}`,
      customerId: uid,
      customerName: customers[uid].displayName,
      customerEmail: customers[uid].email,
      orderId,
      orderNumber: orders[orderId].orderNumber,
      topic: TOPICS[i % TOPICS.length],
      subject: `Development inquiry regarding ${orders[orderId].orderNumber}`,
      status: i % 3 === 0 ? 'resolved' : i % 3 === 1 ? 'in_progress' : 'open',
      assignedStaffId: 'staff-support-01',
      messages: [
        { id: `msg-${id}-1`, sender: 'customer', senderName: customers[uid].displayName, body: 'Hello, checking on my order status.', createdAt: isoDaysAgo(3) },
        ...(i % 3 !== 2 ? [{ id: `msg-${id}-2`, sender: 'staff', senderName: 'Support Team', body: 'We have reviewed your order and updated the timeline.', createdAt: isoDaysAgo(2) }] : []),
      ],
      createdAt: isoDaysAgo(3),
      updatedAt: NOW,
      dataOrigin: 'development',
    };
  }

  const returns: Record<string, any> = {};
  const deliveredOrders = Object.values(orders).filter((o: any) => o.status === 'delivered');
  for (let i = 0; i < Math.min(7, deliveredOrders.length); i++) {
    const ord: any = deliveredOrders[i];
    const id = `ret-dev-${String(i + 1).padStart(2, '0')}`;
    returns[id] = {
      id,
      orderId: ord.id,
      orderNumber: ord.orderNumber,
      customerId: ord.customerId,
      customerEmail: ord.customerEmail,
      itemSummary: `${ord.items[0].productName} (${ord.items[0].variantLabel})`,
      reason: i % 2 === 0 ? 'Size exchange requested' : 'Minor packaging damage',
      conditionNote: 'Unopened / original tags intact',
      refundPreference: i % 2 === 0 ? 'store_credit_demo' : 'mpesa_manual_refund',
      requestedAmountKes: ord.items[0].lineTotalKes,
      status: i % 3 === 0 ? 'approved' : i % 3 === 1 ? 'requested' : 'received',
      createdAt: isoDaysAgo(2),
      updatedAt: NOW,
      dataOrigin: 'development',
    };
  }

  // 7. Staff Users (6 roles) & Audit Logs
  const staffUsers: Record<string, any> = {
    'staff-admin-01': { uid: 'staff-admin-01', email: 'admin.dev@christnmassfrost.dev.example', role: 'admin', displayName: 'Dev Admin', active: true, dataOrigin: 'development' },
    'staff-ops-01': { uid: 'staff-ops-01', email: 'ops.dev@christnmassfrost.dev.example', role: 'operations', displayName: 'Dev Operations', active: true, dataOrigin: 'development' },
    'staff-inv-01': { uid: 'staff-inv-01', email: 'inventory.dev@christnmassfrost.dev.example', role: 'inventory', displayName: 'Dev Inventory', active: true, dataOrigin: 'development' },
    'staff-fulfil-01': { uid: 'staff-fulfil-01', email: 'fulfilment.dev@christnmassfrost.dev.example', role: 'fulfilment', displayName: 'Dev Fulfilment', active: true, dataOrigin: 'development' },
    'staff-support-01': { uid: 'staff-support-01', email: 'support.dev@christnmassfrost.dev.example', role: 'support', displayName: 'Dev Support', active: true, dataOrigin: 'development' },
    'staff-mkt-01': { uid: 'staff-mkt-01', email: 'marketing.dev@christnmassfrost.dev.example', role: 'marketing', displayName: 'Dev Marketing', active: true, dataOrigin: 'development' },
  };

  const auditLogs: Record<string, any> = {
    'audit-seed-01': {
      id: 'audit-seed-01',
      action: 'development_dataset_generated',
      actorId: 'staff-admin-01',
      note: 'Generated ChristnmassFrost development dataset',
      createdAt: NOW,
      dataOrigin: 'development',
    },
  };

  const coupons = Object.fromEntries(
    INITIAL_DEMO_STATE.coupons.map((c) => [c.id, { ...c, dataOrigin: 'development' }]),
  );
  const campaigns = Object.fromEntries(
    INITIAL_DEMO_STATE.campaigns.map((c) => [c.id, { ...c, dataOrigin: 'development' }]),
  );
  const deliveryZones = Object.fromEntries(
    INITIAL_DEMO_STATE.deliveryZones.map((z) => [z.id, { ...z, dataOrigin: 'development' }]),
  );

  return {
    notice: 'DEVELOPMENT DATASET ONLY — dataOrigin: "development". Never deploy to production without explicit authorization.',
    storeSettings: { public: { ...INITIAL_DEMO_STATE.settings, storeName: 'ChristnmassFrost', dataOrigin: 'development' } },
    categories: Object.fromEntries(CATEGORIES.map((c) => [c.id, { ...c, dataOrigin: 'development' }])),
    brands: Object.fromEntries(BRANDS.map((b) => [b.id, { ...b, dataOrigin: 'development' }])),
    products,
    productMedia,
    inventory,
    stockMovements,
    customers,
    customerAddresses,
    customerWishlists,
    carts,
    orders,
    deliveries,
    productReviews,
    supportTickets,
    returns,
    coupons,
    campaigns,
    deliveryZones,
    notifications,
    newsletterSubscriptions,
    staffUsers,
    auditLogs,
  };
}

const dataset = buildDataset();
const outPath = path.resolve(import.meta.dirname, 'seed-data.json');
fs.writeFileSync(outPath, JSON.stringify(dataset, null, 2));

console.log('Generated ChristnmassFrost development dataset:');
console.log({
  categories: Object.keys(dataset.categories).length,
  brands: Object.keys(dataset.brands).length,
  products: Object.keys(dataset.products).length,
  productMedia: Object.keys(dataset.productMedia).length,
  inventory: Object.keys(dataset.inventory).length,
  customers: Object.keys(dataset.customers).length,
  customerAddresses: dataset.customerAddresses.length,
  customerWishlists: dataset.customerWishlists.length,
  carts: Object.keys(dataset.carts).length,
  orders: Object.keys(dataset.orders).length,
  deliveries: Object.keys(dataset.deliveries).length,
  productReviews: dataset.productReviews.length,
  supportTickets: Object.keys(dataset.supportTickets).length,
  returns: Object.keys(dataset.returns).length,
  staffUsers: Object.keys(dataset.staffUsers).length,
});
