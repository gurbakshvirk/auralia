const jwt = require("jsonwebtoken");
const auth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log("Authorization Header:", authHeader);
  const token = authHeader?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token, access denied" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;   
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};


const verifyAdminOrSuperAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Not authorized" });

  console.log("ROLE FROM TOKEN:", req.user.role);

  const role = req.user.role?.toLowerCase();

  if (["admin", "manager", "superadmin"].includes(role)) {
    return next();
  }

  return res.status(403).json({ message: "Access denied" });
};


const verifySuperAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: "Not authorized" });

  if (req.user.role?.toLowerCase() !== "superadmin")
    return res.status(403).json({ message: "Only Super Admin can perform this action" });

  next();
};


module.exports = {
  auth,
  verifyAdminOrSuperAdmin,
  verifySuperAdmin,
};
