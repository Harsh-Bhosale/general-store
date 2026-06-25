// ============================================================
// database/seed.js - Sample Data Seeder
// Run: node database/seed.js
// ============================================================

const db = require('./db');
const bcrypt = require('bcryptjs');

console.log('🌱 Seeding database with sample data...\n');

// ─── Seed Admin & Customer Accounts ──────────────────────────
const adminPass  = bcrypt.hashSync('admin123', 10);
const custPass   = bcrypt.hashSync('customer123', 10);

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (name, email, password, role, phone)
  VALUES (?, ?, ?, ?, ?)
`);

insertUser.run('Store Admin',      'admin@generalstore.com',   adminPass, 'admin',    '9800000001');
insertUser.run('John Customer',    'john@example.com',         custPass,  'customer', '9800000002');
insertUser.run('Jane Customer',    'jane@example.com',         custPass,  'customer', '9800000003');

console.log('✅ Users seeded (admin@generalstore.com / admin123)');
console.log('✅ Users seeded (john@example.com / customer123)\n');

// ─── Seed Products ───────────────────────────────────────────
const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products (name, category, price, stock, description, image_url)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const products = [
  // Fruits & Vegetables
  ['Fresh Apples (1 kg)',     'Fruits & Vegetables', 89,   50, 'Crispy and sweet red apples, freshly sourced from Himachal Pradesh orchards.',                  'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=400&q=80'],
  ['Bananas (1 dozen)',       'Fruits & Vegetables', 45,   80, 'Ripe, sweet bananas perfect for breakfast, smoothies, and snacking.',                           'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80'],
  ['Tomatoes (500g)',         'Fruits & Vegetables', 35,   60, 'Farm-fresh, ripe red tomatoes — ideal for curries, salads, and chutneys.',                      'https://images.unsplash.com/photo-1546470427-e26264be0b11?w=400&q=80'],
  ['Onions (1 kg)',           'Fruits & Vegetables', 40,   100,'Quality onions, essential for everyday Indian cooking.',                                         'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80'],
  ['Potatoes (1 kg)',         'Fruits & Vegetables', 30,   120,'Fresh potatoes — great for aloo sabzi, fries, and curries.',                                     'https://images.unsplash.com/photo-1508313880080-c4bef0730395?w=400&q=80'],
  ['Spinach (250g)',          'Fruits & Vegetables', 25,   40, 'Tender, fresh spinach leaves. Rich in iron and vitamins.',                                       'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80'],
  ['Oranges (6 pcs)',         'Fruits & Vegetables', 75,   55, 'Juicy navel oranges — packed with Vitamin C and natural goodness.',                             'https://images.unsplash.com/photo-1580052614034-c55d20bfee3b?w=400&q=80'],
  ['Carrots (500g)',          'Fruits & Vegetables', 38,   70, 'Crunchy, fresh carrots great for salads, juices, and halwa.',                                   'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80'],

  // Dairy & Eggs
  ['Full Cream Milk (1L)',    'Dairy & Eggs',        65,   200,'Fresh pasteurized full-cream milk — rich in calcium and protein.',                              'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80'],
  ['Amul Butter (500g)',      'Dairy & Eggs',        245,  90, 'Classic Amul salted butter — creamy and delicious for everyday use.',                           'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&q=80'],
  ['Paneer (200g)',           'Dairy & Eggs',        90,   60, 'Fresh homestyle paneer — soft, creamy, and perfect for curries and starters.',                  'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80'],
  ['Eggs (1 dozen)',          'Dairy & Eggs',        75,   150,'Farm fresh brown eggs — nutritious and versatile.',                                              'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80'],
  ['Curd / Dahi (400g)',      'Dairy & Eggs',        45,   80, 'Thick, creamy set curd. Great for raita, lassi, and everyday meals.',                           'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80'],

  // Grains & Pulses
  ['Basmati Rice (1 kg)',     'Grains & Pulses',     120,  200,'Premium long-grain basmati rice — aromatic and fluffy when cooked.',                            'https://images.unsplash.com/photo-1536304993881-ff86d42818ef?w=400&q=80'],
  ['Wheat Atta (5 kg)',       'Grains & Pulses',     230,  80, 'Whole wheat atta — finely milled, ideal for soft rotis and parathas.',                          'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80'],
  ['Toor Dal (500g)',         'Grains & Pulses',     85,   90, 'Premium split pigeon peas — staple of Indian dal preparations.',                                'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=400&q=80'],
  ['Moong Dal (500g)',        'Grains & Pulses',     80,   75, 'Washed and split moong dal — light, nutritious, and easy to digest.',                           'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=400&q=80'],
  ['Chana Dal (500g)',        'Grains & Pulses',     72,   65, 'Split Bengal gram — nutty flavour, great for dals and chutneys.',                               'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=400&q=80'],

  // Snacks & Beverages
  ['Lay\'s Classic Chips',   'Snacks & Beverages',  30,   200,'Crispy salted potato chips — America\'s favourite snack.',                                      'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80'],
  ['Maggi Noodles (4-pack)', 'Snacks & Beverages',  64,   150,'Iconic 2-minute Maggi noodles — quick, tasty, and beloved snack.',                              'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400&q=80'],
  ['Biscuits - Parle-G',     'Snacks & Beverages',  10,   500,'India\'s favourite glucose biscuit — perfect with chai.',                                       'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&q=80'],
  ['Tata Tea Gold (250g)',    'Snacks & Beverages',  95,   100,'Premium Tata Tea Gold — rich, aromatic masala tea blend.',                                      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&q=80'],
  ['Pepsi (2L)',              'Snacks & Beverages',  85,   60, 'Refreshing Pepsi cola — the perfect cool drink for any occasion.',                              'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400&q=80'],
  ['Tropicana Orange Juice',  'Snacks & Beverages',  99,   45, '100% pure squeezed orange juice — fresh and naturally sweet.',                                  'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&q=80'],

  // Household & Cleaning
  ['Surf Excel (1 kg)',       'Household',           185,  60, 'Surf Excel quick wash detergent powder — tough on stains.',                                     'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'],
  ['Vim Dishwash Bar',        'Household',           35,   120,'Vim lemon dishwash bar — cuts grease effectively.',                                             'https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=400&q=80'],
  ['Dettol Soap (125g)',      'Household',           40,   200,'Dettol original antibacterial soap — complete protection.',                                     'https://images.unsplash.com/photo-1585674089178-37b6f1618690?w=400&q=80'],

  // Oils & Condiments
  ['Fortune Sunflower Oil 1L','Oils & Condiments',   145,  80, 'Refined sunflower cooking oil — light, healthy, and flavour-neutral.',                         'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&q=80'],
  ['Maggi Ketchup (500g)',    'Oils & Condiments',   90,   70, 'Rich, tangy Maggi tomato ketchup — a perfect partner for snacks.',                             'https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=400&q=80'],

  // Out of Stock Demo
  ['Organic Honey (250g)',    'Oils & Condiments',   320,  0,  'Pure wild organic honey — harvested from forest beehives. Rich in antioxidants.',              'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&q=80'],
];

const insertMany = db.transaction((rows) => {
  for (const row of rows) insertProduct.run(...row);
});

insertMany(products);
console.log(`✅ ${products.length} products seeded (including 1 out-of-stock item)\n`);

console.log('🎉 Database seeding complete!\n');
console.log('──────────────────────────────────────');
console.log('  Start the server:  npm start');
console.log('  Open browser:      http://localhost:3000');
console.log('  Admin login:       admin@generalstore.com / admin123');
console.log('  Customer login:    john@example.com / customer123');
console.log('──────────────────────────────────────\n');

process.exit(0);
