/**
 * Demo product catalogue for the AI Shopping Assistant.
 *
 * WHY THIS FILE EXISTS
 * --------------------
 * REA analysis of `frontend/src` (Evidence ev_2d24201e332a8e8fd31fe93343be8d65b29e4788e1e955b5b071af17747f5f9c)
 * showed the storefront ships a hard-coded 24-product catalogue inside
 * `frontend/src/App.tsx` and never calls the backend. The Mongo `Product`
 * collection therefore has no guaranteed seed data.
 *
 * So the assistant resolves its catalogue in this order:
 *   1. MongoDB `Product` collection, when connected AND non-empty.
 *   2. This bundled demo catalogue (identical names/prices/categories/images
 *      to the storefront, so recommendations always match what the user sees).
 *
 * Keep this in sync with the `products` array in `frontend/src/App.tsx`.
 */

'use strict';

const unsplash = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=88`;

// Mirrors `categoryImages` in frontend/src/App.tsx (lines 11-20).
const categoryImages = {
  'Ethnic Wear': ['/images/ethnic-wear.png', unsplash('1583391733956-6c782b27ea47'), unsplash('1597983073493-88cd35cfb6e4')],
  'Sarees': ['/images/sarees.png', unsplash('1617627143750-dce65dce0cd6'), unsplash('1585488436790-3a1d58ec2ed1')],
  'Jewellery': ['/images/jewellery.png', unsplash('1599643478518-a784e5dc4c8f'), unsplash('1573405487-9a5b8b0f4ef1')],
  'Handbags': ['/images/handbags.png', '/images/kashmiri-bag.png', unsplash('1594223274512-cdd2b5d4e2bb')],
  'Home Decor': ['/images/home-decor.png', unsplash('1618220179428-22790b461013'), unsplash('1618221195710-dd6c62a0e2e9')],
  'Accessories': ['/images/accessories.png', unsplash('1596462502278-27bfdc403348'), unsplash('1624221388111-a365bfcc25d2')],
  'Festive Collection': ['/images/ethnic-wear.png', unsplash('1596458541835-43a8b1ab7e0d'), unsplash('1603484477859-9e1ab5f1')],
  'Gifts': ['/images/home-decor.png', unsplash('1549465220-1d8f5c0aee5a'), unsplash('1547887537-7c01de94d0a4')]
};

const fetaImages = [
  '/images/dulha-feta.png',
  '/images/marathi-feta.png',
  '/images/rajasthani-pagdi.png',
  '/images/kashmiri-bag.png'
];

// Mirrors `image()` in frontend/src/App.tsx (line 22).
const image = (category, index = 0) =>
  categoryImages[category]
    ? categoryImages[category][index % categoryImages[category].length]
    : fetaImages[index % fetaImages.length];

const CATEGORIES = [
  'Ethnic Wear',
  'Sarees',
  'Jewellery',
  'Handbags',
  'Home Decor',
  'Accessories',
  'Festive Collection',
  'Gifts'
];

const PRODUCTS = [
  { id: 1, name: 'Dulha Feta', category: 'Ethnic Wear', price: 599, originalPrice: 899, image: '/images/dulha-feta.png', rating: 4.7, reviews: 284, stock: 18, description: 'Traditional groom turban crafted for weddings and festive celebrations.' },
  { id: 2, name: 'Marathi Feta', category: 'Ethnic Wear', price: 1299, originalPrice: 1899, image: '/images/marathi-feta.png', rating: 4.8, reviews: 196, stock: 12, description: 'Classic Marathi feta with a proud, traditional silhouette.' },
  { id: 3, name: 'Rajasthani Pagdi', category: 'Accessories', price: 199, originalPrice: 349, image: '/images/rajasthani-pagdi.png', rating: 4.6, reviews: 412, stock: 36, description: 'Royal Rajasthani pagdi inspired by colourful regional craftsmanship.' },
  { id: 4, name: 'Kashmiri Embroidered Bag', category: 'Handbags', price: 499, originalPrice: 799, image: '/images/kashmiri-bag.png', rating: 4.5, reviews: 138, stock: 15, description: 'Traditional embroidered Indian handbag with a roomy interior.' },
  { id: 5, name: 'Brass Lotus Diya Set', category: 'Home Decor', price: 349, originalPrice: 499, image: image('Home Decor', 0), rating: 4.9, reviews: 225, stock: 24, description: 'A radiant brass-finish diya set for festive corners and warm celebrations.' },
  { id: 6, name: 'Gota Hair Accessories', category: 'Accessories', price: 249, originalPrice: 399, image: image('Accessories', 2), rating: 4.4, reviews: 97, stock: 30, description: 'Handcrafted festive hair accessories in vibrant traditional colours.' },
  { id: 7, name: 'Diwali Gift Hamper', category: 'Gifts', price: 899, originalPrice: 1299, image: image('Gifts', 0), rating: 4.8, reviews: 174, stock: 20, description: 'A curated festive hamper with decor and keepsake gift pieces.' },
  { id: 8, name: 'Festive Toran Garland', category: 'Festive Collection', price: 299, originalPrice: 449, image: image('Festive Collection', 0), rating: 4.7, reviews: 109, stock: 22, description: 'Colourful door garland to add warmth and celebration to every entrance.' },
  { id: 9, name: 'Ivory Anarkali Dress', category: 'Ethnic Wear', price: 1099, originalPrice: 1599, image: image('Ethnic Wear', 0), rating: 4.6, reviews: 321, stock: 14, description: 'Flowing festive dress with refined floral detailing.' },
  { id: 10, name: 'Banarasi Silk Saree', category: 'Sarees', price: 1499, originalPrice: 2199, image: image('Sarees', 0), rating: 4.9, reviews: 88, stock: 8, description: 'Rich traditional Banarasi weave with an elegant celebratory finish.' },
  { id: 11, name: 'Kundan Necklace Set', category: 'Jewellery', price: 799, originalPrice: 1199, image: image('Jewellery', 0), rating: 4.7, reviews: 267, stock: 11, description: 'Traditional kundan-inspired necklace and earrings set.' },
  { id: 12, name: 'Sequin Potli Bag', category: 'Handbags', price: 449, originalPrice: 699, image: image('Handbags', 1), rating: 4.5, reviews: 153, stock: 19, description: 'Glittering potli bag with a traditional drawstring closure.' },
  { id: 13, name: 'Handpainted Vases', category: 'Home Decor', price: 699, originalPrice: 999, image: image('Home Decor', 1), rating: 4.6, reviews: 81, stock: 16, description: 'Hand-finished decorative vases for modern Indian homes.' },
  { id: 14, name: 'Kaleera Hair Set', category: 'Accessories', price: 349, originalPrice: 499, image: image('Accessories', 0), rating: 4.8, reviews: 64, stock: 27, description: 'Elegant festive hair adornments inspired by traditional kaleeras.' },
  { id: 15, name: 'Rangoli Art Kit', category: 'Festive Collection', price: 399, originalPrice: 599, image: image('Festive Collection', 1), rating: 4.5, reviews: 119, stock: 25, description: 'Complete colourful rangoli kit for joyful home celebrations.' },
  { id: 16, name: 'Celebration Gift Box', category: 'Gifts', price: 649, originalPrice: 899, image: image('Gifts', 1), rating: 4.7, reviews: 205, stock: 21, description: 'A thoughtfully packed box for weddings and festive gifting.' },
  { id: 17, name: 'Cotton Block Print Suit', category: 'Ethnic Wear', price: 799, originalPrice: 1199, image: image('Ethnic Wear', 1), rating: 4.6, reviews: 142, stock: 17, description: 'Comfortable cotton suit with artisan-inspired block prints.' },
  { id: 18, name: 'Chanderi Pink Saree', category: 'Sarees', price: 999, originalPrice: 1499, image: image('Sarees', 1), rating: 4.7, reviews: 179, stock: 13, description: 'Soft pink chanderi saree with a graceful shimmer.' },
  { id: 19, name: 'Temple Jewellery Bangles', category: 'Jewellery', price: 549, originalPrice: 799, image: image('Jewellery', 2), rating: 4.5, reviews: 99, stock: 23, description: 'Traditional-style bangles for festive and wedding looks.' },
  { id: 20, name: 'Beaded Sling Purse', category: 'Handbags', price: 699, originalPrice: 949, image: image('Handbags', 2), rating: 4.6, reviews: 76, stock: 10, description: 'Detailed beaded ethnic sling purse with a secure zip closure.' },
  { id: 21, name: 'Marble Tea Light Holder', category: 'Home Decor', price: 249, originalPrice: 399, image: image('Home Decor', 2), rating: 4.8, reviews: 188, stock: 34, description: 'Marble-finish tealight holder for traditional festive ambience.' },
  { id: 22, name: 'Golden Waist Belt', category: 'Accessories', price: 299, originalPrice: 449, image: image('Accessories', 1), rating: 4.4, reviews: 71, stock: 29, description: 'A versatile gold-toned belt for ethnic ensembles.' },
  { id: 23, name: 'Handmade Puja Thali', category: 'Festive Collection', price: 549, originalPrice: 749, image: image('Festive Collection', 2), rating: 4.9, reviews: 232, stock: 18, description: 'Decorative brass puja thali for traditional ceremonies.' },
  { id: 24, name: 'Luxury Dry Fruit Box', category: 'Gifts', price: 749, originalPrice: 999, image: image('Gifts', 2), rating: 4.7, reviews: 156, stock: 26, description: 'Premium festive dry fruit gift box in an ornate reusable case.' }
];

module.exports = { PRODUCTS, CATEGORIES };
