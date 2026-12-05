const {
  assertValid,
  normalizeText,
  normalizeEmail,
  normalizePhone,
  requireObjectId,
} = require("./validation.utils");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9]{10,15}$/;
const PASSWORD_MESSAGE =
  "Password must be at least 8 characters and include uppercase, lowercase, a number and a special character";

function validateName(name) {
  assertValid(
    name.length >= 2 && name.length <= 50,
    "Name must be between 2 and 50 characters"
  );
}

function validatePhone(phone) {
  assertValid(
    PHONE_PATTERN.test(phone),
    "Phone number must contain 10 to 15 digits and may start with +"
  );
}

function getRegistrationData(body = {}) {
  const data = {
    name: normalizeText(body.name),
    email: normalizeEmail(body.email),
    password: typeof body.password === "string" ? body.password : "",
    phone: normalizePhone(body.phone),
  };

  assertValid(
    Object.values(data).every(Boolean),
    "Name, email, password and phone are required"
  );

  validateName(data.name);
  validatePhone(data.phone);

  assertValid(EMAIL_PATTERN.test(data.email), "Enter a valid email address");

  const strongPassword =
    data.password.length >= 8 &&
    /[a-z]/.test(data.password) &&
    /[A-Z]/.test(data.password) &&
    /\d/.test(data.password) &&
    /[^A-Za-z0-9\s]/.test(data.password);

  assertValid(strongPassword, PASSWORD_MESSAGE);

  return data;
}

function getLoginCredentials(body = {}) {
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  assertValid(email && password, "Email and password are required");
  assertValid(EMAIL_PATTERN.test(email), "Enter a valid email address");

  return { email, password };
}

function getProfileUpdates(body = {}) {
  const updates = {};

  if (body.name !== undefined) {
    updates.name = normalizeText(body.name);
    validateName(updates.name);
  }

  if (body.phone !== undefined) {
    updates.phone = normalizePhone(body.phone);
    validatePhone(updates.phone);
  }

  assertValid(Object.keys(updates).length > 0, "Name or phone is required");

  return updates;
}

function toPublicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
  };
}

module.exports = {
  getRegistrationData,
  getLoginCredentials,
  getProfileUpdates,
  requireUserId: (value) => requireObjectId(value, "user"),
  toPublicUser,
};
