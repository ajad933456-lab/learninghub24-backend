'use strict';

const admin = require('firebase-admin');
const logger = require('./logger');

const initializeFirebase = () => {
  if (admin.getApps().length > 0) {
    return admin.getApp();
  }

  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY_B64
      ? Buffer.from(process.env.FIREBASE_PRIVATE_KEY_B64, 'base64').toString('utf-8')
      : undefined;

    // temporary debug — remove after confirming it works
    logger.info('Key present: ' + !!privateKey);
    logger.info('Key length: ' + (privateKey ? privateKey.length : 'n/a'));
    logger.info('Key starts with BEGIN: ' + (privateKey ? privateKey.startsWith('-----BEGIN PRIVATE KEY-----') : 'n/a'));
    logger.info('Key ends with END: ' + (privateKey ? privateKey.trim().endsWith('-----END PRIVATE KEY-----') : 'n/a'));

    admin.initializeApp({
      credential: admin.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
    });

    logger.info('✅ Firebase Admin SDK initialized');
    return admin;
  } catch (err) {
    logger.error('Firebase Admin SDK initialization failed:', err.message);
    throw err;
  }
};

module.exports = initializeFirebase;