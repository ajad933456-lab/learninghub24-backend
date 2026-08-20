'use strict';

/**
 * LearningHub24 — Database Seed Script
 *
 * Usage:
 *   npm run seed
 *
 * Seeds:
 *   1. Admin user in MongoDB (Firebase UID from ADMIN_FIREBASE_UID env)
 *   2. Three enquiry credit plans (Basic, Standard, Pro)
 *
 * IMPORTANT: Ensure your .env is configured before running.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Plan = require('../models/Plan');

const PLANS = [
  {
    name: 'Basic',
    description: 'Perfect for getting started. Unlock 5 student contacts.',
    credits: 5,
    price: 19900, // ₹199 in paise
    isActive: true,
    displayOrder: 1,
  },
  {
    name: 'Standard',
    description: 'Most popular. Unlock 15 student contacts at a great value.',
    credits: 15,
    price: 49900, // ₹499 in paise
    isActive: true,
    displayOrder: 2,
  },
  {
    name: 'Pro',
    description: 'Maximum reach. Unlock 50 student contacts.',
    credits: 50,
    price: 149900, // ₹1499 in paise
    isActive: true,
    displayOrder: 3,
  },
];

const seedAdmin = async () => {
  const { ADMIN_EMAIL, ADMIN_FULL_NAME, ADMIN_FIREBASE_UID } = process.env;

  if (!ADMIN_FIREBASE_UID || !ADMIN_EMAIL) {
    console.warn('⚠️  ADMIN_FIREBASE_UID and ADMIN_EMAIL are required for admin seed. Skipping admin creation.');
    return;
  }

  const existing = await User.findOne({ uid: ADMIN_FIREBASE_UID });
  if (existing) {
    console.log(`ℹ️  Admin already exists: ${existing.email}`);
    return;
  }

  const admin = await User.create({
    uid: ADMIN_FIREBASE_UID,
    email: ADMIN_EMAIL,
    fullName: ADMIN_FULL_NAME || 'Super Admin',
    role: 'admin',
    profileStatus: 'active',
    isActive: true,
  });

  console.log(`✅ Admin created: ${admin.email}`);
};

const seedPlans = async () => {
  for (const planData of PLANS) {
    const existing = await Plan.findOne({ name: planData.name });
    if (existing) {
      console.log(`ℹ️  Plan already exists: ${planData.name}`);
      continue;
    }

    const plan = await Plan.create(planData);
    console.log(`✅ Plan created: ${plan.name} — ${plan.credits} credits — ₹${plan.price / 100}`);
  }
};

const runSeed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    await seedAdmin();
    await seedPlans();

    console.log('\n🎉 Seed completed successfully!\n');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB connection closed');
    process.exit(0);
  }
};

runSeed();
