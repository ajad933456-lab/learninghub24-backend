'use strict';

/**
 * Jest `setupFiles` entry (see jest.config.js): runs before each test file and
 * replaces the firebase-admin SDK with the fake in ./firebaseAdminMock.js.
 *
 * Doing this once here, instead of a `jest.mock` call in every suite, means a
 * suite cannot forget it and accidentally load the real SDK.
 */

jest.mock('firebase-admin', () => require('./firebaseAdminMock').firebaseAdmin);
jest.mock('firebase-admin/auth', () => require('./firebaseAdminMock').firebaseAuth);
