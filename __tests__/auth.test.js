'use strict';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Mock firebase-admin BEFORE importing app
jest.mock('firebase-admin', () => require('../src/__mocks__/firebase-admin'));

const app = require('../src/app');
const User = require('../src/models/User');
const firebaseAdmin = require('firebase-admin');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
  jest.clearAllMocks();
});

// Helper: configure firebase mock to return a valid decoded token
const mockFirebaseAuth = (uid = 'test-uid-123', email = 'test@example.com') => {
  firebaseAdmin.auth().verifyIdToken.mockResolvedValue({ uid, email });
};

describe('POST /api/auth/sync', () => {
  it('should create a new student user on first sync', async () => {
    mockFirebaseAuth('uid-student-1', 'student@test.com');

    const res = await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer valid-token')
      .send({ role: 'student', fullName: 'Test Student', phone: '9876543210' });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('student@test.com');
    expect(res.body.data.user.role).toBe('student');
    expect(res.body.data.user.profileStatus).toBe('pending_details');
  });

  it('should return 200 and existing user on subsequent sync', async () => {
    mockFirebaseAuth('uid-existing', 'existing@test.com');

    // First sync
    await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer valid-token')
      .send({ role: 'teacher', fullName: 'Existing Teacher' });

    // Second sync
    const res = await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer valid-token')
      .send({ role: 'teacher', fullName: 'Existing Teacher' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('existing@test.com');
  });

  it('should return 401 when no Authorization header', async () => {
    const res = await request(app)
      .post('/api/auth/sync')
      .send({ role: 'student' });

    expect(res.statusCode).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 422 for invalid role', async () => {
    mockFirebaseAuth();

    const res = await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer valid-token')
      .send({ role: 'admin' }); // admin role not allowed via sync

    expect(res.statusCode).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('should return 401 for invalid Firebase token', async () => {
    firebaseAdmin.auth().verifyIdToken.mockRejectedValue(new Error('Firebase: id-token-expired'));

    const res = await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer bad-token')
      .send({ role: 'student' });

    expect(res.statusCode).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('should return user profile for synced user', async () => {
    mockFirebaseAuth('uid-me-test', 'me@test.com');

    // Sync first
    await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer valid-token')
      .send({ role: 'student' });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer valid-token');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.email).toBe('me@test.com');
  });

  it('should return 404 for unsynced Firebase user', async () => {
    mockFirebaseAuth('uid-never-synced', 'ghost@test.com');

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer valid-token');

    expect(res.statusCode).toBe(404);
  });
});
