const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "photo_sharing_secret_key_2026";
const revokedTokens = new Set();

function extractBearerToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function getAuthUser(req) {
  const token = extractBearerToken(req);
  if (!token || revokedTokens.has(token)) {
    return null;
  }
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

function requireAuth(req, res, next) {
  const user = getAuthUser(req);
  if (!user) {
    return res.status(401).send("Unauthorized");
  }
  req.user = user;
  return next();
}

module.exports = {
  JWT_SECRET,
  revokedTokens,
  extractBearerToken,
  getAuthUser,
  requireAuth,
};
