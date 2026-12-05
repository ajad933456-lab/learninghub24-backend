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

// Create an admin user directly in DB
const createAdmin = async () => {
  return User.create({
    uid: 'admin-uid',
    email: 'admin@learninghub24.com',
    fullName: 'Super Admin',
    role: 'admin',
    profileStatus: 'active',
    isActive: true,
  });
};

// Create a pending teacher
const createPendingTeacher = async () => {
  const teacher = await User.create({
    uid: 'teacher-pending-uid',
    email: 'pending@teacher.com',
    fullName: 'Pending Teacher',
    role: 'teacher',
    profileStatus: 'pending_approval',
    isActive: true,
  });

  await TeacherProfile.create({
    user: teacher._id,
    // Class category -> subjects, as the TeacherProfile model expects.
    subjectsTaught: { 'VI-VIII': ['Science'] },
    experienceYears: 3,
    teachingMode: 'online',
    city: 'Bangalore',
    hourlyRate: 400,
    bio: 'Experienced science teacher seeking students.',
  });

  return teacher;
};

describe('GET /api/admin/teachers/pending', () => {
  it('should return pending teachers for admin', async () => {
    await createAdmin();
    await createPendingTeacher();

    mockFirebaseAuth('admin-uid', 'admin@learninghub24.com');

    const res = await request(app)
      .get('/api/admin/teachers/pending')
      .set('Authorization', 'Bearer admin-token');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.teachers.length).toBe(1);
    expect(res.body.data.teachers[0].profileStatus).toBe('pending_approval');
  });

  it('should return 403 for non-admin users', async () => {
    await User.create({
      uid: 'student-uid',
      email: 'student@test.com',
      role: 'student',
      profileStatus: 'active',
    });

    mockFirebaseAuth('student-uid', 'student@test.com');

    const res = await request(app)
      .get('/api/admin/teachers/pending')
      .set('Authorization', 'Bearer student-token');

    expect(res.statusCode).toBe(403);
  });
});

describe('PATCH /api/admin/teachers/:id/approve', () => {
  it('should approve a pending teacher', async () => {
    await createAdmin();
    const teacher = await createPendingTeacher();

    mockFirebaseAuth('admin-uid', 'admin@learninghub24.com');

    const res = await request(app)
      .patch(`/api/admin/teachers/${teacher._id}/approve`)
      .set('Authorization', 'Bearer admin-token');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.profileStatus).toBe('active');

    const updatedTeacher = await User.findById(teacher._id);
    expect(updatedTeacher.profileStatus).toBe('active');
  });
});

describe('PATCH /api/admin/teachers/:id/reject', () => {
  it('should reject a teacher with a reason', async () => {
    await createAdmin();
    const teacher = await createPendingTeacher();

    mockFirebaseAuth('admin-uid', 'admin@learninghub24.com');

    const res = await request(app)
      .patch(`/api/admin/teachers/${teacher._id}/reject`)
      .set('Authorization', 'Bearer admin-token')
      .send({ rejectionReason: 'Profile information is incomplete or inaccurate.' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user.profileStatus).toBe('rejected');
  });

  it('should return 422 when rejectionReason is missing', async () => {
    await createAdmin();
    const teacher = await createPendingTeacher();

    mockFirebaseAuth('admin-uid', 'admin@learninghub24.com');

    const res = await request(app)
      .patch(`/api/admin/teachers/${teacher._id}/reject`)
      .set('Authorization', 'Bearer admin-token')
      .send({});

    expect(res.statusCode).toBe(422);
  });
});

describe('GET /api/admin/dashboard/stats', () => {
  it('should return dashboard statistics', async () => {
    await createAdmin();

    mockFirebaseAuth('admin-uid', 'admin@learninghub24.com');

    const res = await request(app)
      .get('/api/admin/dashboard/stats')
      .set('Authorization', 'Bearer admin-token');

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveProperty('users');
    expect(res.body.data).toHaveProperty('revenue');
    expect(res.body.data).toHaveProperty('queries');
  });
});
