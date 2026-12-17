const jwt = require("jsonwebtoken");

/**
 * Extracts a JWT from Authorization: Bearer header or the token cookie.
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  return req.cookies?.token || null;
}

/**
 * Verifies the request JWT and returns the decoded payload, or responds 401.
 */
function decodeToken(req, res) {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ message: "unauthorised" });
    return null;
  }
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401).json({ message: "unauthorised" });
    return null;
  }
}

module.exports = { extractToken, decodeToken };
