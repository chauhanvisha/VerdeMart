
db = db.getSiblingDB('productdb');

const newProducts = [
  // ── Organic Food ──────────────────────────────────────────
  {
    name: 'Organic Matcha Green Tea Powder (100g)',
    description: 'Ceremonial grade matcha from Japanese farms. Rich in antioxidants. Recyclable tin packaging, no artificial additives.',
    price: 24.99, category: 'Organic Food', brand: 'ZenLeaf',
    image_url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=400',
    stock: 110, carbon_score: 10,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: false, vegan: true, local: false },
    co2_saved_kg: 1.5, recyclability_pct: 90, sourcing_country: 'Japan',
    avg_rating: 4.8, total_reviews: 42, times_sold: 130, is_active: true
  },
  {
    name: 'Sprouted Quinoa Grain (1kg)',
    description: 'USDA certified organic quinoa. Pre-sprouted for better nutrition absorption. Compostable kraft paper bag.',
    price: 11.99, category: 'Organic Food', brand: 'AndeanRoots',
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
    stock: 200, carbon_score: 9,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 2.0, recyclability_pct: 100, sourcing_country: 'Peru',
    avg_rating: 4.6, total_reviews: 28, times_sold: 85, is_active: true
  },
  {
    name: 'Raw Cacao Powder (250g)',
    description: 'Unprocessed, stone-ground cacao. Ethically sourced from small farmers. More antioxidants than processed cocoa.',
    price: 13.50, category: 'Organic Food', brand: 'WildCacao',
    image_url: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?w=400',
    stock: 175, carbon_score: 14,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: false, vegan: true, local: false },
    co2_saved_kg: 1.1, recyclability_pct: 85, sourcing_country: 'Ecuador',
    avg_rating: 4.7, total_reviews: 35, times_sold: 95, is_active: true
  },
  {
    name: 'Apple Cider Vinegar with Mother (500ml)',
    description: 'Raw, unfiltered, unpasteurised. Glass bottle. Supports gut health naturally without synthetic additives.',
    price: 8.99, category: 'Organic Food', brand: 'OrchardPure',
    image_url: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?w=400',
    stock: 150, carbon_score: 7,
    eco_badges: { organic: true, recycled: false, fair_trade: false, zero_waste: false, vegan: true, local: true },
    co2_saved_kg: 0.9, recyclability_pct: 80, sourcing_country: 'USA',
    avg_rating: 4.5, total_reviews: 60, times_sold: 180, is_active: true
  },
  {
    name: 'Mixed Seed Superfood Blend (400g)',
    description: 'Chia, flax, hemp and pumpkin seeds. Certified organic. High omega-3. Resealable compostable pouch.',
    price: 15.99, category: 'Organic Food', brand: 'SeedCycle',
    image_url: 'https://images.unsplash.com/photo-1611171711791-b34e43f57d8a?w=400',
    stock: 130, carbon_score: 11,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 1.3, recyclability_pct: 95, sourcing_country: 'Canada',
    avg_rating: 4.4, total_reviews: 22, times_sold: 65, is_active: true
  },
  {
    name: 'Cold-Brew Organic Coffee Bags (10-Pack)',
    description: 'Single-origin Arabica coffee in compostable brew bags. Slow-steep, low-acid, no plastics or bleach.',
    price: 19.99, category: 'Organic Food', brand: 'SlowBrew',
    image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400',
    stock: 90, carbon_score: 13,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 1.7, recyclability_pct: 100, sourcing_country: 'Colombia',
    avg_rating: 4.9, total_reviews: 55, times_sold: 210, is_active: true
  },

  // ── Eco Home ─────────────────────────────────────────────
  {
    name: 'Compostable Dish Soap Bar (2-Pack)',
    description: 'Replaces 2 plastic bottles. Coconut-based, grease-cutting formula. Lasts 3 months. Zero plastic waste.',
    price: 9.99, category: 'Eco Home', brand: 'CleanSlate',
    image_url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400',
    stock: 250, carbon_score: 8,
    eco_badges: { organic: true, recycled: false, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 1.0, recyclability_pct: 100, sourcing_country: 'Netherlands',
    avg_rating: 4.6, total_reviews: 44, times_sold: 160, is_active: true
  },
  {
    name: 'Organic Cotton Reusable Kitchen Towels (6-Pack)',
    description: 'Replace 3,000 paper towels. GOTS-certified organic cotton, machine washable 200+ times.',
    price: 27.00, category: 'Eco Home', brand: 'LoopHome',
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
    stock: 100, carbon_score: 16,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 4.5, recyclability_pct: 100, sourcing_country: 'India',
    avg_rating: 4.7, total_reviews: 38, times_sold: 110, is_active: true
  },
  {
    name: 'Solar-Powered Outdoor Fairy Lights (10m)',
    description: 'Solar panel charges in 6 hours, illuminates up to 12 hours. No batteries, no wiring. Weatherproof.',
    price: 42.00, category: 'Eco Home', brand: 'SunGlow',
    image_url: 'https://images.unsplash.com/photo-1548586196-aa5803b77379?w=400',
    stock: 60, carbon_score: 20,
    eco_badges: { organic: false, recycled: true, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 6.0, recyclability_pct: 75, sourcing_country: 'Taiwan',
    avg_rating: 4.3, total_reviews: 29, times_sold: 72, is_active: true
  },
  {
    name: 'Bamboo Laundry Pegs (30-Pack)',
    description: 'FSC-certified bamboo. Stronger than plastic, naturally antimicrobial. Lasts years, fully biodegradable.',
    price: 7.49, category: 'Eco Home', brand: 'BambooBase',
    image_url: 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=400',
    stock: 400, carbon_score: 5,
    eco_badges: { organic: false, recycled: false, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 0.5, recyclability_pct: 100, sourcing_country: 'China',
    avg_rating: 4.2, total_reviews: 17, times_sold: 55, is_active: true
  },
  {
    name: 'Natural Beeswax Candle Set (3-Pack)',
    description: 'Hand-poured from raw beeswax. Cotton wick. Cleans air as it burns. 40+ hour burn time per candle.',
    price: 31.00, category: 'Eco Home', brand: 'HiveLight',
    image_url: 'https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=400',
    stock: 80, carbon_score: 17,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: false, vegan: false, local: true },
    co2_saved_kg: 2.2, recyclability_pct: 70, sourcing_country: 'USA',
    avg_rating: 4.8, total_reviews: 50, times_sold: 140, is_active: true
  },

  // ── Green Fashion ─────────────────────────────────────────
  {
    name: 'Organic Cotton Unisex Tee',
    description: 'GOTS-certified 100% organic cotton. Fair-trade sewing. Dyed with low-impact natural dyes. Unisex fit.',
    price: 38.00, category: 'Green Fashion', brand: 'TerraThread',
    image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400',
    stock: 200, carbon_score: 19,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: false, vegan: true, local: false },
    co2_saved_kg: 3.2, recyclability_pct: 100, sourcing_country: 'India',
    avg_rating: 4.5, total_reviews: 66, times_sold: 195, is_active: true
  },
  {
    name: 'Recycled Wool Beanie',
    description: 'Made from 100% post-consumer recycled wool. Warm, itch-free, and certified by Global Recycled Standard.',
    price: 29.00, category: 'Green Fashion', brand: 'WoolLoop',
    image_url: 'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=400',
    stock: 120, carbon_score: 21,
    eco_badges: { organic: false, recycled: true, fair_trade: true, zero_waste: false, vegan: false, local: false },
    co2_saved_kg: 4.0, recyclability_pct: 95, sourcing_country: 'Scotland',
    avg_rating: 4.6, total_reviews: 33, times_sold: 88, is_active: true
  },
  {
    name: 'Cork Leather Wallet',
    description: 'Sustainable cork harvested without cutting trees. Water-resistant, vegan, and ultra lightweight.',
    price: 44.00, category: 'Green Fashion', brand: 'CorkCraft',
    image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400',
    stock: 75, carbon_score: 14,
    eco_badges: { organic: false, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 2.5, recyclability_pct: 100, sourcing_country: 'Portugal',
    avg_rating: 4.4, total_reviews: 21, times_sold: 58, is_active: true
  },
  {
    name: 'Hemp Canvas Tote Bag',
    description: 'Heavy-duty hemp canvas. Replaces 700 plastic bags over its lifetime. Natural undyed fabric.',
    price: 19.99, category: 'Green Fashion', brand: 'HempHaul',
    image_url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400',
    stock: 300, carbon_score: 6,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 5.0, recyclability_pct: 100, sourcing_country: 'France',
    avg_rating: 4.7, total_reviews: 77, times_sold: 240, is_active: true
  },
  {
    name: 'Tencel Denim Jeans',
    description: 'Made from lyocell (Tencel) in a closed-loop water system. Soft as silk, durable as denim.',
    price: 95.00, category: 'Green Fashion', brand: 'FluidDenim',
    image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400',
    stock: 50, carbon_score: 28,
    eco_badges: { organic: false, recycled: false, fair_trade: true, zero_waste: false, vegan: true, local: false },
    co2_saved_kg: 7.5, recyclability_pct: 80, sourcing_country: 'Austria',
    avg_rating: 4.5, total_reviews: 19, times_sold: 43, is_active: true
  },

  // ── Clean Beauty ──────────────────────────────────────────
  {
    name: 'Solid Shampoo Bar (Citrus & Ginger)',
    description: 'One bar = 3 shampoo bottles saved. Sulphate-free, silicone-free. 80+ washes. Compostable wrap.',
    price: 12.99, category: 'Clean Beauty', brand: 'LatherUp',
    image_url: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=400',
    stock: 180, carbon_score: 9,
    eco_badges: { organic: true, recycled: false, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 1.4, recyclability_pct: 100, sourcing_country: 'UK',
    avg_rating: 4.6, total_reviews: 88, times_sold: 270, is_active: true
  },
  {
    name: 'Rosehip Seed Facial Oil (30ml)',
    description: 'Cold-pressed, unrefined rosehip oil. Reduces scars and fine lines. Glass dropper, cruelty-free.',
    price: 21.99, category: 'Clean Beauty', brand: 'PureRoots',
    image_url: 'https://images.unsplash.com/photo-1601049676869-702ea24cfd58?w=400',
    stock: 95, carbon_score: 12,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: false, vegan: true, local: false },
    co2_saved_kg: 0.7, recyclability_pct: 90, sourcing_country: 'Chile',
    avg_rating: 4.8, total_reviews: 62, times_sold: 185, is_active: true
  },
  {
    name: 'Natural Deodorant Stick (Lavender)',
    description: 'Aluminium-free, baking soda free. Works with your body. 24h protection. Paper push-up tube.',
    price: 10.99, category: 'Clean Beauty', brand: 'OdourFree',
    image_url: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=400',
    stock: 220, carbon_score: 11,
    eco_badges: { organic: true, recycled: false, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 0.6, recyclability_pct: 100, sourcing_country: 'USA',
    avg_rating: 4.3, total_reviews: 45, times_sold: 135, is_active: true
  },
  {
    name: 'Bamboo Charcoal Face Mask Sheet (5-Pack)',
    description: 'Biodegradable bamboo fibre masks. Deep pore cleansing without synthetic chemicals or microplastics.',
    price: 14.99, category: 'Clean Beauty', brand: 'PureRoots',
    image_url: 'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400',
    stock: 160, carbon_score: 15,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 0.5, recyclability_pct: 100, sourcing_country: 'South Korea',
    avg_rating: 4.4, total_reviews: 31, times_sold: 98, is_active: true
  },
  {
    name: 'SPF 50 Mineral Sunscreen (100ml)',
    description: 'Reef-safe zinc oxide formula. Water resistant 80 min. No oxybenzone, no octinoxate. Recyclable tube.',
    price: 25.00, category: 'Clean Beauty', brand: 'SunShield',
    image_url: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400',
    stock: 140, carbon_score: 16,
    eco_badges: { organic: false, recycled: true, fair_trade: false, zero_waste: false, vegan: true, local: false },
    co2_saved_kg: 0.8, recyclability_pct: 85, sourcing_country: 'Australia',
    avg_rating: 4.5, total_reviews: 40, times_sold: 120, is_active: true
  },

  // ── Zero Waste ────────────────────────────────────────────
  {
    name: 'Silicone Reusable Food Storage Bags (Set of 4)',
    description: 'Replace 500+ zip-lock bags per year. Freezer, microwave and dishwasher safe. Leak-proof seal.',
    price: 32.00, category: 'Zero Waste', brand: 'SealSmart',
    image_url: 'https://images.unsplash.com/photo-1585664811641-48f68c8b10a5?w=400',
    stock: 130, carbon_score: 20,
    eco_badges: { organic: false, recycled: false, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 3.8, recyclability_pct: 80, sourcing_country: 'Germany',
    avg_rating: 4.7, total_reviews: 54, times_sold: 162, is_active: true
  },
  {
    name: 'Compostable Bin Liners (30-Pack)',
    description: 'EN13432 certified fully compostable. Handles 10kg. Works in home and municipal compost systems.',
    price: 8.99, category: 'Zero Waste', brand: 'GreenBag',
    image_url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400',
    stock: 350, carbon_score: 7,
    eco_badges: { organic: false, recycled: false, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 2.5, recyclability_pct: 100, sourcing_country: 'Italy',
    avg_rating: 4.3, total_reviews: 26, times_sold: 80, is_active: true
  },
  {
    name: 'Bamboo Cutlery Travel Set',
    description: 'Fork, knife, spoon, chopsticks and straw in a drawstring cotton pouch. Never use plastic cutlery again.',
    price: 15.00, category: 'Zero Waste', brand: 'EatClean',
    image_url: 'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=400',
    stock: 200, carbon_score: 6,
    eco_badges: { organic: false, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 1.8, recyclability_pct: 100, sourcing_country: 'Vietnam',
    avg_rating: 4.6, total_reviews: 47, times_sold: 145, is_active: true
  },
  {
    name: 'Glass Food Containers with Bamboo Lids (Set of 3)',
    description: 'Borosilicate glass containers. Airtight bamboo lids. Oven, microwave and dishwasher safe. Stack-able.',
    price: 49.00, category: 'Zero Waste', brand: 'ClearStore',
    image_url: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400',
    stock: 85, carbon_score: 23,
    eco_badges: { organic: false, recycled: false, fair_trade: false, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 4.2, recyclability_pct: 95, sourcing_country: 'Czech Republic',
    avg_rating: 4.8, total_reviews: 39, times_sold: 105, is_active: true
  },
  {
    name: 'Copper Tongue Scraper',
    description: 'Ayurvedic oral care tool. 100% pure copper, naturally antimicrobial. Lasts a lifetime. Zero waste.',
    price: 11.99, category: 'Zero Waste', brand: 'CopperCare',
    image_url: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400',
    stock: 260, carbon_score: 8,
    eco_badges: { organic: false, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 0.7, recyclability_pct: 100, sourcing_country: 'India',
    avg_rating: 4.5, total_reviews: 33, times_sold: 100, is_active: true
  },
  {
    name: 'Reusable Cotton Produce Bags (Set of 8)',
    description: 'Mesh and muslin cotton bags for fruit, veg and bulk items. Machine washable. Replaces 400+ plastic bags.',
    price: 17.99, category: 'Zero Waste', brand: 'FreshBag',
    image_url: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=400',
    stock: 310, carbon_score: 7,
    eco_badges: { organic: true, recycled: false, fair_trade: true, zero_waste: true, vegan: true, local: false },
    co2_saved_kg: 2.8, recyclability_pct: 100, sourcing_country: 'Turkey',
    avg_rating: 4.7, total_reviews: 68, times_sold: 200, is_active: true
  }
];

// Add timestamps
const now = new Date();
newProducts.forEach(p => {
  p.createdAt = now;
  p.updatedAt = now;
  p.__v = 0;
});

const result = db.products.insertMany(newProducts);
print('✅ Inserted ' + result.insertedIds.length + ' new products!');
print('📦 Total products now: ' + db.products.countDocuments());
