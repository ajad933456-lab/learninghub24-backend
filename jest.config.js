'use strict';

/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  moduleNameMapper: {
    '^firebase-admin$': '<rootDir>/src/__mocks__/firebase-admin.js',
  },
  setupFilesAfterFramework: [],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/seed/**',
    '!src/__mocks__/**',
  ],
};
