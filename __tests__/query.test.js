'use strict';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// firebase-admin is faked for every suite: see __tests__/helpers/setupFirebaseMock.js.

const app = require('../src/app');
const User = require('../src/models/User');
const Query = require('../src/models/Query');
const { getAuth } = require('firebase-admin/auth');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
  await Query.deleteMany({});
  jest.clearAllMocks();
});

const mockFirebaseAuth = (uid, email) => {
  getAuth().verifyIdToken.mockResolvedValue({ uid, email });
};

// Create an active student user
const createActiveStudent = async (uid = 'student-uid', email = 'student@test.com') => {
  mockFirebaseAuth(uid, email);
  await request(app)
    .post('/api/auth/sync')
    .set('Authorization', 'Bearer valid-token')
    .send({ role: 'student' });

  // Directly set to active
  await User.findOneAndUpdate({ uid }, { profileStatus: 'active' });
};

const validQuery = {
  title: 'Need a Math tutor for Class 10 CBSE',
  subject: 'Mathematics',
  description: 'Looking for an experienced Math tutor for CBSE Class 10 board exam preparation.',
  board: 'CBSE',
  city: 'Delhi',
  preferredMode: 'online',
  budget: 1000,
};

describe('POST /api/queries', () => {
  it('should create a query for an active student', async () => {
    await createActiveStudent();
    mockFirebaseAuth('student-uid', 'student@test.com');

    const res = await request(app)
      .post('/api/queries')
      .set('Authorization', 'Bearer valid-token')
      .send(validQuery);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.query.title).toBe(validQuery.title);
    expect(res.body.data.query.status).toBe('open');
  });

  it('should return 422 for missing required fields', async () => {
    await createActiveStudent();
    mockFirebaseAuth('student-uid', 'student@test.com');

    const res = await request(app)
      .post('/api/queries')
      .set('Authorization', 'Bearer valid-token')
      .send({ title: 'Short' }); // too short and missing other fields

    expect(res.statusCode).toBe(422);
  });
});

describe('GET /api/queries/my', () => {
  it('should return queries created by the student', async () => {
    await createActiveStudent();
    mockFirebaseAuth('student-uid', 'student@test.com');

    // Create a query
    await request(app)
      .post('/api/queries')
      .set('Authorization', 'Bearer valid-token')
      .send(validQuery);

    mockFirebaseAuth('student-uid', 'student@test.com');
    const res = await request(app)
      .get('/api/queries/my')
      .set('Authorization', 'Bearer valid-token');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.queries.length).toBe(1);
    expect(res.body.data.queries[0].subject).toBe('Mathematics');
  });
});

describe('PATCH /api/queries/:id', () => {
  it('should update the query', async () => {
    await createActiveStudent();
    mockFirebaseAuth('student-uid', 'student@test.com');

    const createRes = await request(app)
      .post('/api/queries')
      .set('Authorization', 'Bearer valid-token')
      .send(validQuery);

    const queryId = createRes.body.data.query._id;

    mockFirebaseAuth('student-uid', 'student@test.com');
    const res = await request(app)
      .patch(`/api/queries/${queryId}`)
      .set('Authorization', 'Bearer valid-token')
      .send({ city: 'Mumbai' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.query.city).toBe('Mumbai');
  });
});

describe('DELETE /api/queries/:id', () => {
  it('should delete own query', async () => {
    await createActiveStudent();
    mockFirebaseAuth('student-uid', 'student@test.com');

    const createRes = await request(app)
      .post('/api/queries')
      .set('Authorization', 'Bearer valid-token')
      .send(validQuery);

    const queryId = createRes.body.data.query._id;

    mockFirebaseAuth('student-uid', 'student@test.com');
    const res = await request(app)
      .delete(`/api/queries/${queryId}`)
      .set('Authorization', 'Bearer valid-token');

    expect(res.statusCode).toBe(200);
  });
});
