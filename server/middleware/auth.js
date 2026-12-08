const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "photo_sharing_secret_key_2026";
const revokedTokens = new Set();

function getToken(req) {
  const header = req.headers["authorization"] || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : null;
}

function verifyToken(req, res, next) {
  const token = getToken(req);
  if (!token || revokedTokens.has(token)) {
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
