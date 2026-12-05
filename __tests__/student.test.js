'use strict';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// firebase-admin is faked for every suite: see __tests__/helpers/setupFirebaseMock.js.

const app = require('../src/app');
const User = require('../src/models/User');
const StudentProfile = require('../src/models/StudentProfile');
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
  await StudentProfile.deleteMany({});
  jest.clearAllMocks();
});

const mockFirebaseAuth = (uid, email) => {
  getAuth().verifyIdToken.mockResolvedValue({ uid, email });
};

// Helper: create and sync a student user
const createStudent = async (uid = 'student-uid', email = 'student@test.com') => {
  mockFirebaseAuth(uid, email);
  await request(app)
    .post('/api/auth/sync')
    .set('Authorization', 'Bearer valid-token')
    .send({ role: 'student', fullName: 'Test Student' });
};

const validProfileData = {
  class: '10',
  board: 'CBSE',
  city: 'Delhi',
  subjectsInterested: ['Mathematics', 'Physics'],
  preferredMode: 'online',
  budgetRange: { min: 500, max: 2000 },
  preferredLanguage: ['English', 'Hindi'],
  learningGoal: 'Score 95% in board exams',
};

describe('POST /api/students/profile', () => {
  it('should create a student profile and set profileStatus to active', async () => {
    await createStudent();
    mockFirebaseAuth('student-uid', 'student@test.com');

    const res = await request(app)
      .post('/api/students/profile')
      .set('Authorization', 'Bearer valid-token')
      .send(validProfileData);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.profile.class).toBe('10');
    expect(res.body.data.profile.board).toBe('CBSE');
    expect(res.body.data.profile.subjectsInterested).toContain('Mathematics');

    // Check profileStatus updated
    const user = await User.findOne({ uid: 'student-uid' });
    expect(user.profileStatus).toBe('active');
  });

  it('should return 422 for missing required fields', async () => {
    await createStudent();
    mockFirebaseAuth('student-uid', 'student@test.com');

    const res = await request(app)
      .post('/api/students/profile')
      .set('Authorization', 'Bearer valid-token')
      .send({ class: '10' }); // missing required fields

    expect(res.statusCode).toBe(422);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('should return 403 when a teacher tries to access student profile route', async () => {
    mockFirebaseAuth('teacher-uid', 'teacher@test.com');
    await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer valid-token')
      .send({ role: 'teacher' });

    mockFirebaseAuth('teacher-uid', 'teacher@test.com');

    const res = await request(app)
      .post('/api/students/profile')
      .set('Authorization', 'Bearer valid-token')
      .send(validProfileData);

    expect(res.statusCode).toBe(403);
  });
});

describe('GET /api/students/profile', () => {
  it('should return the student profile', async () => {
    await createStudent('s2', 's2@test.com');
    mockFirebaseAuth('s2', 's2@test.com');

    await request(app)
      .post('/api/students/profile')
      .set('Authorization', 'Bearer valid-token')
      .send(validProfileData);

    mockFirebaseAuth('s2', 's2@test.com');
    const res = await request(app)
      .get('/api/students/profile')
      .set('Authorization', 'Bearer valid-token');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.profile.city).toBe('Delhi');
  });
});
