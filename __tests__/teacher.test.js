'use strict';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// firebase-admin is faked for every suite: see __tests__/helpers/setupFirebaseMock.js.

const app = require('../src/app');
const User = require('../src/models/User');
const TeacherProfile = require('../src/models/TeacherProfile');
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
  await TeacherProfile.deleteMany({});
  jest.clearAllMocks();
});

const mockFirebaseAuth = (uid, email) => {
  getAuth().verifyIdToken.mockResolvedValue({ uid, email });
};

const createTeacher = async (uid = 'teacher-uid', email = 'teacher@test.com') => {
  mockFirebaseAuth(uid, email);
  await request(app)
    .post('/api/auth/sync')
    .set('Authorization', 'Bearer valid-token')
    .send({ role: 'teacher', fullName: 'Test Teacher' });
};

// subjectsTaught maps a class category (as in src/seed/seedSubject.js) to the
// subjects taught for it; see src/validators/teacher.validator.js.
const validTeacherProfile = {
  subjectsTaught: {
    'IX-X': ['Mathematics', 'Physics'],
    'XI-XII': ['Physics'],
  },
  qualifications: ['B.Tech', 'M.Sc'],
  experienceYears: 5,
  teachingMode: 'online',
  city: 'Mumbai',
  bio: 'Experienced teacher with 5 years of teaching Mathematics and Physics.',
  hourlyRate: 500,
};

describe('POST /api/teachers/profile', () => {
  it('should create teacher profile and set profileStatus to pending_approval', async () => {
    await createTeacher();
    mockFirebaseAuth('teacher-uid', 'teacher@test.com');

    const res = await request(app)
      .post('/api/teachers/profile')
      .set('Authorization', 'Bearer valid-token')
      .send(validTeacherProfile);

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.profile.subjectsTaught).toEqual(validTeacherProfile.subjectsTaught);
    expect(res.body.data.profile.hourlyRate).toBe(500);

    const user = await User.findOne({ uid: 'teacher-uid' });
    expect(user.profileStatus).toBe('pending_approval');
  });

  it('should return 422 for missing required fields', async () => {
    await createTeacher();
    mockFirebaseAuth('teacher-uid', 'teacher@test.com');

    const res = await request(app)
      .post('/api/teachers/profile')
      .set('Authorization', 'Bearer valid-token')
      .send({ bio: 'Just a bio, missing required fields' });

    expect(res.statusCode).toBe(422);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('should return 422 for invalid teachingMode', async () => {
    await createTeacher();
    mockFirebaseAuth('teacher-uid', 'teacher@test.com');

    const res = await request(app)
      .post('/api/teachers/profile')
      .set('Authorization', 'Bearer valid-token')
      .send({ ...validTeacherProfile, teachingMode: 'hybrid' });

    expect(res.statusCode).toBe(422);
  });

  it('should return 422 when subjectsTaught is a flat list instead of a class-to-subjects map', async () => {
    await createTeacher();
    mockFirebaseAuth('teacher-uid', 'teacher@test.com');

    const res = await request(app)
      .post('/api/teachers/profile')
      .set('Authorization', 'Bearer valid-token')
      .send({ ...validTeacherProfile, subjectsTaught: ['Mathematics', 'Physics'] });

    expect(res.statusCode).toBe(422);
  });

  it('should return 403 when a student accesses teacher profile route', async () => {
    mockFirebaseAuth('student-uid', 'student@test.com');
    await request(app)
      .post('/api/auth/sync')
      .set('Authorization', 'Bearer valid-token')
      .send({ role: 'student' });

    mockFirebaseAuth('student-uid', 'student@test.com');

    const res = await request(app)
      .post('/api/teachers/profile')
      .set('Authorization', 'Bearer valid-token')
      .send(validTeacherProfile);

    expect(res.statusCode).toBe(403);
  });
});

describe('GET /api/teachers/profile', () => {
  it('should return the teacher profile', async () => {
    await createTeacher('t2', 't2@test.com');
    mockFirebaseAuth('t2', 't2@test.com');

    await request(app)
      .post('/api/teachers/profile')
      .set('Authorization', 'Bearer valid-token')
      .send(validTeacherProfile);

    mockFirebaseAuth('t2', 't2@test.com');
    const res = await request(app)
      .get('/api/teachers/profile')
      .set('Authorization', 'Bearer valid-token');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.profile.city).toBe('Mumbai');
    expect(res.body.data.profile.subjectsTaught).toEqual(validTeacherProfile.subjectsTaught);
  });
});
