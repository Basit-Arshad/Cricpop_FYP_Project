const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const UserSession = require("../models/userSession.model");

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. No token provided.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.sessionId) {
      return res.status(401).json({
        message: "Session is invalid. Please log in again.",
      });
    }

    const session = await UserSession.findOne({
      _id: decoded.sessionId,
      user: decoded.id,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        message: "Session has expired or was logged out.",
      });
    }

    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found. Token is invalid.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: "Your account is deactivated.",
      });
    }

    req.user = user;
    req.session = session;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
      error: error.message,
    });
  }
}


function authorizeRoles(...allowedRoles) {
  return function (req, res, next) {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied. You are not allowed to perform this action.",
      });
    }

    next();
  };
}
module.exports = {
  protect,
  authorizeRoles,
};
