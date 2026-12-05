'use strict';

/**
 * Guards the test harness itself: every suite must get the firebase-admin fake
 * from __tests__/helpers/, never the real SDK, so no test can reach Firebase.
 */

const firebaseAdmin = require('firebase-admin');
const { getAuth } = require('firebase-admin/auth');
const { mockAuth } = require('./helpers/firebaseAdminMock');
const initializeFirebase = require('../src/config/firebase');

describe('firebase-admin test fake', () => {
  it('replaces both firebase-admin and firebase-admin/auth', () => {
    expect(jest.isMockFunction(firebaseAdmin.initializeApp)).toBe(true);
    expect(jest.isMockFunction(getAuth)).toBe(true);
  });

  it('hands the app and the tests the same auth object', () => {
    expect(getAuth()).toBe(mockAuth);
  });

  it('lets the app initialise Firebase once, without credentials leaving the process', () => {
    initializeFirebase();
    initializeFirebase();

    expect(firebaseAdmin.initializeApp).toHaveBeenCalledTimes(1);
    expect(firebaseAdmin.getApps()).toHaveLength(1);
  });
});
