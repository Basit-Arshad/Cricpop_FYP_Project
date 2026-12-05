const mongoose = require("mongoose");
const { HttpError } = require("./controller.utils");

function assertValid(condition, message, status = 400) {
  if (!condition) throw new HttpError(status, message);
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeEmail(value) {
  return normalizeText(value).toLowerCase();
}

function normalizePhone(value) {
  return typeof value === "string" ? value.replace(/[\s()-]/g, "") : "";
}

function requireObjectId(value, resourceName) {
  assertValid(
    mongoose.Types.ObjectId.isValid(value),
    `Invalid ${resourceName} ID`
  );
  return value;
}

module.exports = {
  assertValid,
  normalizeText,
  normalizeEmail,
  normalizePhone,
  requireObjectId,
};
