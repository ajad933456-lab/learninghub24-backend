# Changelog & Backend Requirements: Email Verification

This document outlines the recent frontend changes made to implement Firebase SMTP email verification and lists the corresponding backend requirements needed to fully secure the application.

## Frontend Changelog

1. **Auth Context Updates (`contexts/AuthContext.tsx`)**
   - Added a call to Firebase's `sendEmailVerification(user)` immediately after a user signs up.
   - Added `resendVerificationEmail()` and `reloadFirebaseUser()` functions to manage the verification state.

2. **New Page (`app/verify-email/page.tsx`)**
   - Created a dedicated UI for users who have not yet verified their email.
   - Includes functionality to check the verification status ("I've verified my email") and to resend the verification email (with a 60-second cooldown).

3. **Dashboard Protection (`app/(dashboard)/layout.tsx`)**
   - Added routing logic to block unverified users from accessing the dashboard.
   - If a logged-in user has `!firebaseUser.emailVerified`, they are instantly redirected to `/verify-email`.

---

## Backend Requirements

To ensure that unverified users cannot bypass the frontend and interact with APIs directly, the backend must enforce email verification at the authentication layer.

### 1. Update Auth Middleware
The Firebase token passed in the `Authorization: Bearer <token>` header includes an `email_verified` claim. The authentication middleware (likely in `src/middlewares/auth.js` or similar) should check this claim.

**Requirement:** 
If the user's `email_verified` claim is `false`, the backend should return a `403 Forbidden` for routes that mutate data or provide sensitive information.

*Note:* You may want to exclude `/api/auth/me` and `/api/auth/sync` from this strict check so that the frontend can still establish the session, but all other protected routes (e.g., creating queries, updating profile) should enforce it.

### 2. Update User Model (Optional but Recommended)
If the backend maintains its own `isEmailVerified` field on the MongoDB `User` model, it should be updated when the user makes an authenticated request with a valid `email_verified` token. 

**Requirement:**
In the auth middleware or a dedicated endpoint, if the Firebase token indicates `email_verified: true` but the MongoDB user document has `isEmailVerified: false`, sync it to `true`.
