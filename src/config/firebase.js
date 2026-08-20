'use strict';

const admin = require('firebase-admin');
const logger = require('./logger');

const initializeFirebase = () => {
  // firebase-admin v12+ uses getApps() instead of admin.apps
  if (admin.getApps().length > 0) {
    return admin.getApp();
  }

  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY
      ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      : undefined;

    logger.info('Key length: ' + (privateKey ? privateKey.length : 'undefined'));
    logger.info('Key starts: ' + (privateKey ? privateKey.substring(0, 30) : 'n/a'));
    logger.info('Key ends: ' + (privateKey ? privateKey.substring(privateKey.length - 30) : 'n/a'));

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
