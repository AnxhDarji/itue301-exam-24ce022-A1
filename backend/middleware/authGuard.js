const jwt = require("jsonwebtoken");

function authGuard(req, res, next) {
  const authorization = req.get("Authorization");
  const match = authorization && authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: "A valid Bearer token is required.",
    });
  }

  if (!process.env.JWT_SECRET) {
    console.error("Authentication failed: JWT_SECRET is not configured.");
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured.",
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(match[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    typeof decoded.id !== "string" ||
    typeof decoded.role !== "string"
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }

  req.user = {
    id: decoded.id,
    role: decoded.role,
  };

  return next();
}

module.exports = authGuard;
