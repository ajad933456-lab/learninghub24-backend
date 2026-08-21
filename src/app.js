'use strict';

require('dotenv').config();

const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const xss = require('xss-clean');
const swaggerUi = require('swagger-ui-express');

const initializeFirebase = require('./config/firebase');
const swaggerSpec = require('./config/swagger');
const logger = require('./config/logger');
const globalErrorHandler = require('./middlewares/globalErrorHandler');
const AppError = require('./utils/AppError');

// Route imports
const authRoutes = require('./routes/auth.routes');
const studentRoutes = require('./routes/student.routes');
const teacherRoutes = require('./routes/teacher.routes');
const queryRoutes = require('./routes/query.routes');
const paymentRoutes = require('./routes/payment.routes');
const planRoutes = require('./routes/plan.routes');
const courseRoutes = require('./routes/course.routes');
const reviewRoutes = require('./routes/review.routes');
const notificationRoutes = require('./routes/notification.routes');
const adminRoutes = require('./routes/admin.routes');
const subjectRoutes = require('./routes/subject.routes');
const publicPaymentRoutes = require('./routes/publicPayment.routes');

// Initialize Firebase Admin SDK
initializeFirebase();

const app = express();

// =====================
// Trust Proxy (if behind reverse proxy like Nginx)
// =====================
app.set('trust proxy', 1);

// =====================
// Security Middleware
// =====================
app.use(helmet());

const allowedOrigins = [
  'http://localhost:3000',
  'https://learninghub24.com',
  'https://www.learninghub24.com',
  "https://learninghub24-frontend.vercel.app",
  "https://learninghub24-frontend-c24102kuu-celestial-weavers-projects.vercel.app",
  "https://orangered-guanaco-490175.hostingersite.com",
  process.env.CORS_ORIGIN,
  "http://10.144.245.46:3000"
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    data: null,
    errors: null,
  },
});
app.use('/api', limiter);

// =====================
// Request Body Parsing
// =====================

// Webhook route needs raw body for signature verification
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// Attach rawBody for webhook handler
app.use('/api/payments/webhook', (req, res, next) => {
  req.rawBody = req.body;
  next();
});

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// =====================
// Data Sanitization
// =====================
app.use(mongoSanitize()); // Against NoSQL injection
app.use(xss()); // Against XSS
app.use(hpp()); // Against HTTP Parameter Pollution

// =====================
// Logging
// =====================
if (process.env.NODE_ENV !== 'test') {
  app.use(
    morgan('combined', {
      stream: {
        write: (msg) => logger.http(msg.trim()),
      },
    })
  );
}

// =====================
// Swagger Documentation
// =====================
app.use(
  '/api/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'LearningHub24 API Docs',
    customCss: '.swagger-ui .topbar { display: none }',
  })
);

// =====================
// Health Check
// =====================
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'LearningHub24 API is running',
    data: {
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
    errors: null,
  });
});

// =====================
// API Routes
// =====================
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/public/payments', publicPaymentRoutes);

// =====================
// 404 Handler
// =====================
app.all('*', (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
});

// =====================
// Global Error Handler
// =====================
app.use(globalErrorHandler);

module.exports = app;
