'use strict';

/**
 * Fake firebase-admin SDK shared by every test suite.
 *
 * It mirrors the modular API the app uses with firebase-admin 14:
 *   - `src/config/firebase.js` calls `getApps()`, `getApp()`, `cert()` and
 *     `initializeApp()` from `firebase-admin`;
 *   - `src/middlewares/verifyFirebaseToken.js` calls `getAuth()` from
 *     `firebase-admin/auth`, then `verifyIdToken()` / `getUser()` on it.
 *
 * `__tests__/helpers/setupFirebaseMock.js` (a Jest `setupFiles` entry) swaps
 * both module paths for the objects below, so no suite can load the real SDK
 * or reach Firebase. Suites stub token checks through the shared auth object:
 *
 *   const { getAuth } = require('firebase-admin/auth');
 *   getAuth().verifyIdToken.mockResolvedValue({ uid, email });
 *
 * State lives for one test file: Jest gives each file a fresh module registry.
 */

/** The single auth instance `getAuth()` returns, so stubs set in a test reach the app. */
const mockAuth = {
  verifyIdToken: jest.fn(),
  getUser: jest.fn(),
};

/** Apps "initialised" so far; lets `initializeFirebase()` take its real code path once. */
const initialisedApps = [];
const defaultApp = { name: '[DEFAULT]' };

/** Stand-in for `require('firebase-admin')`. */
const firebaseAdmin = {
  initializeApp: jest.fn(() => {
    initialisedApps.push(defaultApp);
    return defaultApp;
  }),
  getApps: jest.fn(() => initialisedApps),
  getApp: jest.fn(() => defaultApp),
  // Records the service account instead of parsing a private key.
  cert: jest.fn((serviceAccount) => ({ serviceAccount })),
};

/** Stand-in for `require('firebase-admin/auth')`. */
const firebaseAuth = {
  getAuth: jest.fn(() => mockAuth),
};

module.exports = { firebaseAdmin, firebaseAuth, mockAuth };
