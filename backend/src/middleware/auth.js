const jwt = require("jsonwebtoken");

const getSecret = () => process.env.JWT_SECRET || "development-secret-change-before-deploy";

const auth = (req, res, next) => {
  const authorization = req.headers.authorization || "";

  if (!authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "A funkció használatához be kell jelentkezned."
    });
  }

  try {
    const token = authorization.substring(7);
    req.user = jwt.verify(token, getSecret());
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "A bejelentkezés lejárt. Jelentkezz be újra."
    });
  }
};

const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Ehhez a művelethez adminisztrátori jogosultság szükséges."
    });
  }
  next();
};

module.exports = { auth, adminOnly, getSecret };
