const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

// Populate safe CI environment variables if not already set (never requires real .env in GitHub Actions)
process.env.MONGO_URI ||= "mongodb://127.0.0.1:27017/krishidhara_ci";
process.env.JWT_SECRET ||= "ci_dummy_jwt_secret_minimum_32_characters_long";
process.env.VERIFICATION_TOKEN_SECRET ||= "ci_dummy_verify_secret_minimum_32_chars";
process.env.EMAIL_USER ||= "ci@krishidhara.local";
process.env.EMAIL_PASS ||= "ci_dummy_password";
process.env.EMAIL_FROM ||= "KrishiDhara CI <ci@krishidhara.local>";
process.env.CLIENT_URL ||= "http://localhost:5173";
process.env.NODE_ENV ||= "test";

const app = require("../server/app");
const {
  generateOTP,
  hashOTP,
  verifyOTP,
  normalizeMobile,
  isValidIndianMobile,
} = require("../server/utils/otp");
const {
  signAuthToken,
  verifyAuthToken,
  signVerificationToken,
  verifyVerificationToken,
  getAuthCookieOptions,
} = require("../server/utils/jwt");
const {
  resolveParticipantSide,
  applyInitiateCompletion,
  applyConfirmCompletion,
} = require("../server/utils/transactionCompletion");
const { authorizeRoles } = require("../server/middleware/authorize");
const errorHandler = require("../server/middleware/errorHandler");
const { submitRating } = require("../server/controllers/ratingController");

const startServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });

const request = (url, method = "GET") =>
  new Promise((resolve, reject) => {
    const req = http.request(url, { method }, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on("error", reject);
    req.end();
  });

test("CI Express Smoke: /api/health, /api/locations/states, 401 auth guard, 404", async () => {
  const { server, baseUrl } = await startServer();
  try {
    const health = await request(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);

    const states = await request(`${baseUrl}/api/locations/states`);
    assert.equal(states.status, 200);
    assert.ok(Array.isArray(states.body.data) && states.body.data.length > 0);

    const protectedRoute = await request(`${baseUrl}/api/labour-requirements`);
    assert.equal(protectedRoute.status, 401);

    const missing = await request(`${baseUrl}/api/non-existent-ci-check`);
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test("CI Unit: OTP generation, bcrypt hashing, and Indian mobile validation", async () => {
  const otp = generateOTP();
  assert.match(otp, /^\d{6}$/);

  const hash = await hashOTP(otp);
  assert.notEqual(hash, otp);
  assert.equal(await verifyOTP(otp, hash), true);
  assert.equal(await verifyOTP("000000", hash), false);

  assert.equal(normalizeMobile("+91 98765-43210"), "9876543210");
  assert.equal(isValidIndianMobile("9876543210"), true);
  assert.equal(isValidIndianMobile("5999999999"), false);
});

test("CI Unit: JWT auth & verification tokens and cookie options", () => {
  const auth = signAuthToken("u1", "farmer");
  const authPayload = verifyAuthToken(auth);
  assert.equal(authPayload.userId, "u1");
  assert.equal(authPayload.role, "farmer");

  const verify = signVerificationToken("f@test.com", "farmer");
  const verifyPayload = verifyVerificationToken(verify);
  assert.equal(verifyPayload.email, "f@test.com");

  assert.equal(getAuthCookieOptions("production").secure, true);
  assert.equal(getAuthCookieOptions("development").secure, false);
});

test("CI Unit: RBAC authorizeRoles, mutual completion state machine, and rating boundaries", async () => {
  const mw = authorizeRoles("farmer");
  let err403 = null;
  mw({ user: { role: "dealer" } }, {}, (e) => (err403 = e));
  assert.equal(err403.statusCode, 403);

  const doc = {
    farmerId: "F1",
    labourId: "L1",
    farmerConfirmedCompletion: false,
    labourConfirmedCompletion: false,
    status: "Accepted",
  };
  assert.equal(resolveParticipantSide(doc, "F1", "farmerId", "labourId"), "A");
  applyInitiateCompletion({
    doc,
    userId: "F1",
    partyAField: "farmerId",
    partyBField: "labourId",
    partyAConfirmField: "farmerConfirmedCompletion",
    partyBConfirmField: "labourConfirmedCompletion",
  });
  assert.equal(doc.status, "Completed Pending Confirmation");

  applyConfirmCompletion({
    doc,
    userId: "L1",
    partyAField: "farmerId",
    partyBField: "labourId",
    partyAConfirmField: "farmerConfirmedCompletion",
    partyBConfirmField: "labourConfirmedCompletion",
  });
  assert.equal(doc.status, "Completed");

  let ratingErr = null;
  await submitRating(
    { user: { _id: "507f1f77bcf86cd799439012" }, body: { transactionId: "507f1f77bcf86cd799439011", transactionType: "Hiring", rating: 6 } },
    {},
    (e) => (ratingErr = e)
  );
  assert.equal(ratingErr.statusCode, 400);

  const mockRes = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json() { return this; } };
  errorHandler({ name: "TokenExpiredError" }, {}, mockRes, () => {});
  assert.equal(mockRes.statusCode, 401);
});
