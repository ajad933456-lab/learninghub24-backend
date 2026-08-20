'use strict';

const Razorpay = require('razorpay');
const logger = require('./logger');

let razorpayInstance;

const getRazorpay = () => {
  if (razorpayInstance) return razorpayInstance;

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    logger.warn('Razorpay credentials not configured. Payment features will be unavailable.');
    return null;
  }

  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  logger.info('✅ Razorpay initialized');
  return razorpayInstance;
};

module.exports = getRazorpay;
