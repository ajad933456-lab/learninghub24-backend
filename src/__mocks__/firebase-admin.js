'use strict';

// Firebase Admin SDK mock for testing
// Placed at src/__mocks__/firebase-admin.js so Jest auto-mocks it

const mockAuth = {
  verifyIdToken: jest.fn(),
};

const admin = {
  auth: jest.fn(() => mockAuth),
  apps: ['mock-app'], // Prevent re-initialization
  initializeApp: jest.fn(),
  credential: {
    cert: jest.fn(),
  },
};

module.exports = admin;
module.exports.__mockAuth = mockAuth;
