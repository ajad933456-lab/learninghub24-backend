'use strict';

/**
 * Tests for the public (guest) payment flow used by the header "Pay Now"
 * modal and the shareable /pay-now page.
 *
 * Razorpay, the Mongoose models and the activity log are replaced with fakes,
 * so these tests touch no network, database or Razorpay account.
 *
 * These are unit tests of the service and controller: unlike the HTTP suites
 * they need no in-memory MongoDB or supertest, so they stay fast and focus on
 * the payment maths and signature checks.
 */

const crypto = require('crypto');

// ─── Fakes ──────────────────────────────────────────────────────────────────

// Razorpay: echoes the order back so tests can inspect the charged amount.
const mockOrdersCreate = jest.fn();
jest.mock('../src/config/razorpay', () => () => ({ orders: { create: mockOrdersCreate } }));

// Payment model: an in-memory list keyed by razorpayOrderId.
const mockPayments = new Map();
jest.mock('../src/models/Payment', () => ({
  create: jest.fn(async (doc) => {
    const saved = { _id: `pay_doc_${mockPayments.size + 1}`, ...doc };
    mockPayments.set(doc.razorpayOrderId, saved);
    return saved;
  }),
  findOne: jest.fn(async ({ razorpayOrderId }) => mockPayments.get(razorpayOrderId) ?? null),
  findOneAndUpdate: jest.fn(async ({ razorpayOrderId, status }, update) => {
    const doc = mockPayments.get(razorpayOrderId);
    // Honour the `{ status: { $ne: 'paid' } }` guard used by fulfillGuestPayment.
    if (!doc || (status && status.$ne && doc.status === status.$ne)) return null;
    Object.assign(doc, update.$set ?? update);
    return doc;
  }),
}));
jest.mock('../src/models/User', () => ({}));
jest.mock('../src/models/Notification', () => ({}));
jest.mock('../src/services/activity.service', () => ({ logActivity: jest.fn() }));

const Payment = require('../src/models/Payment');
const {
  calculateGuestAmounts,
  createGuestOrder,
  verifyGuestPayment,
} = require('../src/services/publicPayment.service');
const { createPublicOrder } = require('../src/controllers/publicPayment.controller');

// ─── Helpers ────────────────────────────────────────────────────────────────

const TEST_KEY_SECRET = 'test_razorpay_secret';
let orderCounter = 0;

beforeAll(() => {
  process.env.RAZORPAY_KEY_SECRET = TEST_KEY_SECRET;
});

beforeEach(() => {
  mockPayments.clear();
  mockOrdersCreate.mockImplementation(async (opts) => ({
    id: `order_test_${++orderCounter}`,
    amount: opts.amount,
    currency: opts.currency,
    receipt: opts.receipt,
    notes: opts.notes,
  }));
});

const payer = { fullName: 'Test Payer', email: 'payer@test.com', phone: '9999999999' };

/** Signs an order/payment pair the same way Razorpay checkout does. */
const sign = (orderId, paymentId) =>
  crypto.createHmac('sha256', TEST_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');

/**
 * Runs a catchAsync-wrapped controller and resolves once it has either sent
 * a response or forwarded an error to next().
 *
 * @returns {Promise<{ status?: number, body?: any, error?: Error }>}
 */
const runController = (controller, body) =>
  new Promise((resolve) => {
    const res = {};
    res.status = jest.fn(() => res);
    res.json = jest.fn((json) => resolve({ status: res.status.mock.calls[0][0], body: json }));
    controller({ body }, res, (error) => resolve({ error }));
  });

// ─── Tests ──────────────────────────────────────────────────────────────────

describe('calculateGuestAmounts', () => {
  it('adds 18% GST when includeGst is true', () => {
    expect(calculateGuestAmounts(500, true)).toEqual({ baseAmount: 50000, gstAmount: 9000, amount: 59000 });
  });

  it('charges exactly the entered amount when includeGst is false', () => {
    expect(calculateGuestAmounts(500, false)).toEqual({ baseAmount: 50000, gstAmount: 0, amount: 50000 });
  });

  it('converts rupees with paise to whole paise without float drift', () => {
    expect(calculateGuestAmounts('199.99', false).amount).toBe(19999);
  });
});

describe('createGuestOrder', () => {
  it('keeps adding 18% GST by default (header Pay Now modal behaviour)', async () => {
    const { order, payment } = await createGuestOrder({ ...payer, amount: 500 });

    expect(order.amount).toBe(59000);
    expect(mockOrdersCreate).toHaveBeenCalledWith(expect.objectContaining({ amount: 59000, currency: 'INR' }));
    expect(payment).toMatchObject({ baseAmount: 50000, gstAmount: 9000, amount: 59000 });
  });

  it('charges exactly the entered amount when includeGst is false (/pay-now page)', async () => {
    const { order } = await createGuestOrder({ ...payer, amount: 500, includeGst: false });

    expect(order.amount).toBe(50000);
    expect(mockOrdersCreate).toHaveBeenCalledWith(expect.objectContaining({ amount: 50000 }));
    expect(Payment.create).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentType: 'guest',
        razorpayOrderId: order.id,
        baseAmount: 50000,
        gstAmount: 0,
        amount: 50000,
        status: 'created',
        customDetails: payer,
      })
    );
  });

  it('only opts out of GST for the boolean false, not the string "false"', async () => {
    const { order } = await createGuestOrder({ ...payer, amount: 500, includeGst: 'false' });
    expect(order.amount).toBe(59000);
  });

  it.each([
    ['amount is zero', { ...payer, amount: 0 }],
    ['fullName is missing', { email: payer.email, phone: payer.phone, amount: 500 }],
    ['email is missing', { fullName: payer.fullName, phone: payer.phone, amount: 500 }],
    ['phone is missing', { fullName: payer.fullName, email: payer.email, amount: 500 }],
  ])('rejects with 400 when %s', async (_label, data) => {
    await expect(createGuestOrder({ ...data, includeGst: false })).rejects.toMatchObject({ statusCode: 400 });
    expect(mockOrdersCreate).not.toHaveBeenCalled();
  });
});

describe('createPublicOrder controller', () => {
  it('passes includeGst: false from the request body through to the order', async () => {
    const { status, body, error } = await runController(createPublicOrder, { ...payer, amount: 250, includeGst: false });

    expect(error).toBeUndefined();
    expect(status).toBe(201);
    expect(body.data.order.amount).toBe(25000);
    expect(body.data.payment.gstAmount).toBe(0);
  });

  it('adds GST when the body has no includeGst field (unchanged modal request)', async () => {
    const { status, body } = await runController(createPublicOrder, { ...payer, amount: 250 });

    expect(status).toBe(201);
    expect(body.data.order.amount).toBe(29500);
  });

  it('forwards validation errors to next()', async () => {
    const { error } = await runController(createPublicOrder, { ...payer, amount: -5, includeGst: false });
    expect(error).toMatchObject({ statusCode: 400 });
  });
});

describe('verifyGuestPayment', () => {
  it('marks a no-GST order as paid and keeps the charged amount unchanged', async () => {
    const { order } = await createGuestOrder({ ...payer, amount: 750, includeGst: false });
    const paymentId = 'pay_test_1';

    const payment = await verifyGuestPayment(order.id, paymentId, sign(order.id, paymentId));

    expect(payment).toMatchObject({
      status: 'paid',
      razorpayPaymentId: paymentId,
      amount: 75000,
      gstAmount: 0,
    });
  });

  it('rejects a bad signature and marks the payment failed', async () => {
    const { order } = await createGuestOrder({ ...payer, amount: 750, includeGst: false });

    await expect(verifyGuestPayment(order.id, 'pay_test_2', 'not-a-real-signature')).rejects.toMatchObject({
      statusCode: 400,
    });
    expect(mockPayments.get(order.id).status).toBe('failed');
  });
});
