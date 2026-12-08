const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "photo_sharing_secret_key_2026";
const revokedTokens = [];

function getToken(req) {
  const header = req.headers["authorization"];
  if (!header) return null;
  if (header.startsWith("Bearer ")) {
    return header.slice(7);
  }
  return null;
}

function verifyToken(req, res, next) {
  const token = getToken(req);
  if (!token || revokedTokens.includes(token)) {
    return res.status(401).send("Unauthorized");
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).send("Unauthorized");
  }
}

module.exports = { JWT_SECRET, revokedTokens, getToken, verifyToken };
