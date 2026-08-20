// verifyFirebaseToken.js
'use strict';

const { getAuth } = require('firebase-admin/auth'); // modular import
const User = require('../models/User');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const verifyFirebaseToken = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authorization token is missing or malformed. Expected: Bearer <token>', 401));
  }

  const idToken = authHeader.split(' ')[1];

  let decodedToken;
  try {
    decodedToken = await getAuth().verifyIdToken(idToken); // was admin.auth().verifyIdToken(...)
  } catch (err) {
    console.error('Firebase verifyIdToken failed:', err.code, err.message);
    return next(new AppError('Invalid or expired Firebase token. Please sign in again.', 401));
  }

  let { uid, email, email_verified } = decodedToken;
  
  // Exclude auth routes from strict verification check so the frontend can initialize the session
  const excludedRoutes = ['/api/auth/me', '/api/auth/sync', '/api/auth/verify-email'];
  const isExcluded = excludedRoutes.some(route => req.originalUrl.includes(route));

  // Handle stale client tokens: if token says unverified, double check with Firebase directly
  if (email_verified === false && !isExcluded) {
    try {
      const userRecord = await getAuth().getUser(uid);
      if (userRecord.emailVerified) {
        email_verified = true; // Token is just stale, email is actually verified
      } else {
        return next(new AppError('Email not verified. Please verify your email to access this resource.', 403));
      }
    } catch (err) {
      return next(new AppError('Email not verified. Please verify your email to access this resource.', 403));
    }
  }

  req.firebaseUser = { uid, email, email_verified };

  const user = await User.findOne({ uid });

  // Sync email verification status to MongoDB if it just got verified
  if (user && email_verified && !user.isEmailVerified) {
    user.isEmailVerified = true;
    await user.save();
  }

  req.user = user || null;

  next();
});

module.exports = verifyFirebaseToken;