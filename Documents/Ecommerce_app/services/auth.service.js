const jwt = require("jsonwebtoken");
const UserSession = require("../models/userSession.model");

function getSessionExpiry(expiresIn) {
  if (typeof expiresIn === "number" && Number.isFinite(expiresIn)) {
    return new Date(Date.now() + expiresIn * 1000);
  }

  const match = String(expiresIn).trim().match(/^(\d+)\s*([smhd])$/i);
  if (!match) return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const unitMilliseconds = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return new Date(
    Date.now() + Number(match[1]) * unitMilliseconds[match[2].toLowerCase()]
  );
}

async function createUserSession(user) {
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  const session = new UserSession({
    user: user._id,
    expiresAt: getSessionExpiry(expiresIn),
  });

  const token = jwt.sign(
    { id: user._id, role: user.role, sessionId: session._id },
    process.env.JWT_SECRET,
    { expiresIn }
  );

  session.userToken = token;
  await session.save();

  return token;
}

module.exports = { createUserSession };
