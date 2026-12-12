/**
 * Database Seed Script
 * Module: ENSTA WAMD - TD-TP 3 / TD-TP 5 (DzTech Store)
 *
 * Clears existing products and populates the database with the 12 DzTech Store
 * electronics and computing peripherals matching the TD-TP 2 catalog.
 *
 * Run manually with: npm run seed
 * Also exports `seedIfEmpty()` for automatic first-boot seeding in cloud deployments.
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, disconnectDB } = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');

const seedProductsList = [
  {
    name: 'MacBook Air M2',
    category: 'Ordinateurs',
    price: 1299.00,
    oldPrice: 1449.00,
    discount: '-10%',
    description: 'Écran Liquid Retina 13,6 pouces, autonomie impressionnante jusqu’à 18 heures et performances M2 exceptionnelles.',
    rating: 5.0,
    reviews: 98,
    stock: 8,
    badge: 'Bestseller',
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'AirPods Pro',
    category: 'Audio',
    price: 649.00,
    oldPrice: 810.00,
    discount: '-20%',
    description: 'Réduction active du bruit 2x plus efficace, Audio spatial personnalisé avec suivi dynamique des mouvements de la tête.',
    rating: 5.0,
    reviews: 76,
    stock: 18,
    badge: 'Promo',
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Samsung Galaxy Watch 6',
    category: 'Montres connectées',
    price: 699.00,
    oldPrice: 790.00,
    discount: '-12%',
    description: 'Suivi avancé du sommeil et de la composition corporelle, écran saphir résistant et lunette rotative intuitive.',
    rating: 5.0,
    reviews: 63,
    stock: 14,
    badge: null,
    imageUrl: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Sony WH-1000XM5',
    category: 'Audio',
    price: 849.00,
    oldPrice: 999.00,
    discount: '-15%',
    description: 'Leader incontesté de la réduction de bruit avec deux processeurs et huit microphones pour une immersion totale.',
    rating: 5.0,
    reviews: 84,
    stock: 9,
    badge: 'Top Choix',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Manette Sans Fil Xbox Series',
    category: 'Gaming',
    price: 220.00,
    oldPrice: 245.00,
    discount: '-10%',
    description: 'Surface texturée ergonomique, croix multidirectionnelle hybride et bouton de partage dédié sur PC et console.',
    rating: 4.9,
    reviews: 110,
    stock: 22,
    badge: null,
    imageUrl: 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Chargeur Rapide GaN 100W',
    category: 'Accessoires',
    price: 149.00,
    oldPrice: 199.00,
    discount: '-25%',
    description: 'Technologie Gallium Nitride ultra-compacte avec 3x USB-C et 1x USB-A pour recharger 4 appareils simultanément.',
    rating: 4.8,
    reviews: 52,
    stock: 15,
    badge: 'Offre Spéciale',
    imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    category: 'Smartphones',
    price: 1399.00,
    oldPrice: 1520.00,
    discount: '-8%',
    description: 'Écran Dynamic AMOLED 2X lumineux avec S Pen intégré et fonctions Galaxy AI révolutionnaires.',
    rating: 4.9,
    reviews: 91,
    stock: 6,
    badge: 'Nouveauté',
    imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'iPad Pro 11" M2 Liquid Retina',
    category: 'Ordinateurs',
    price: 1099.00,
    oldPrice: 1290.00,
    discount: '-15%',
    description: 'Performances exceptionnelles avec la puce M2, écran ProMotion 120Hz et prise en charge de l’Apple Pencil survol.',
    rating: 5.0,
    reviews: 47,
    stock: 7,
    badge: null,
    imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Apple Watch Ultra 2',
    category: 'Montres connectées',
    price: 1190.00,
    oldPrice: 1350.00,
    discount: '-12%',
    description: 'Boîtier en titane de 49mm résistant aux environnements extrêmes, GPS double fréquence haute précision et autonomie 72h.',
    rating: 4.9,
    reviews: 39,
    stock: 5,
    badge: 'Pro',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Hub Station USB-C 10-en-1',
    category: 'Accessoires',
    price: 189.00,
    oldPrice: 230.00,
    discount: '-18%',
    description: 'Double sortie 4K HDMI, charge rapide 100W PD, Ethernet Gigabit, lecteurs cartes SD/MicroSD en alliage d’aluminium.',
    rating: 4.7,
    reviews: 68,
    stock: 11,
    badge: null,
    imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'Clavier Gamer RGB Mécanique',
    category: 'Gaming',
    price: 299.00,
    oldPrice: 375.00,
    discount: '-20%',
    description: 'Switches mécaniques personnalisés ultra-réactifs, rétroéclairage RGB dynamique et châssis aluminium brossé.',
    rating: 4.8,
    reviews: 89,
    stock: 13,
    badge: 'Gaming',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80'
  },
  {
    name: 'iPhone 15 Pro Max',
    category: 'Smartphones',
    price: 1499.00,
    oldPrice: 1650.00,
    discount: '-9%',
    description: 'Design titane aérospatial, puce A17 Pro révolutionnaire, bouton Action personnalisable et zoom optique 5x.',
    rating: 5.0,
    reviews: 124,
    stock: 9,
    badge: 'Bestseller',
    imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=600&q=80'
  }
];

/**
 * Ensure default DzTech Store admin account exists in MongoDB
 */
const ensureAdminUser = async () => {
  try {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@dztech.dz').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@DzTech2026';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: 'DzTech Admin',
        username: 'admin',
        email: adminEmail,
        role: 'admin',
        passwordHash
      });
      console.log(`[Seed] Created default admin account: ${adminEmail} (username: admin)`);
    } else if (existingAdmin.role !== 'admin' || !existingAdmin.username) {
      existingAdmin.role = 'admin';
      existingAdmin.username = existingAdmin.username || 'admin';
      await existingAdmin.save();
    }
  } catch (err) {
    console.warn('[Seed] Admin user setup skipped:', err.message);
  }
};

/**
 * Automatically seed products and admin user if needed (helpful for first cloud boot)
 */
const seedIfEmpty = async () => {
  try {
    await ensureAdminUser();
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(seedProductsList);
      console.log(`[Seed] Auto-seeded ${seedProductsList.length} initial DzTech Store products.`);
    }
  } catch (err) {
    console.warn('[Seed] Auto-seed check skipped:', err.message);
  }
};

const seedDatabase = async () => {
  try {
    console.log('[Seed] Connecting to database...');
    await connectDB();

    console.log('[Seed] Clearing existing products...');
    const deleteResult = await Product.deleteMany({});
    console.log(`[Seed] Removed ${deleteResult.deletedCount} existing products.`);

    console.log('[Seed] Inserting sample DzTech Store products...');
    const insertedProducts = await Product.insertMany(seedProductsList);
    console.log(`[Seed] Successfully inserted ${insertedProducts.length} products:`);

    insertedProducts.forEach((p, index) => {
      console.log(`  ${index + 1}. [${p.category}] ${p.name} - ${p.price.toFixed(2)} DA (Stock: ${p.stock})`);
    });

    await ensureAdminUser();
    console.log('\n[Seed] Database seed completed successfully!');
  } catch (error) {
    console.error('[Seed] Database seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

// Execute if run directly
if (require.main === module) {
  seedDatabase();
}

module.exports = {
  seedDatabase,
  seedIfEmpty,
  ensureAdminUser,
  seedProductsList
};
