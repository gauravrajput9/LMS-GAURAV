import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";

export const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: isProduction ? "None" : "Lax",
    secure: isProduction,
    path: "/",
  };
};

export const isAuthenticated = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const decodedToken = jwt.verify(token, process.env.DIGITAL_SIGNATURE_KEY);

    const user = decodedToken.user_id
      ? await User.findById(decodedToken.user_id).select("-password")
      : await User.findOne({ email: decodedToken.email }).select("-password");

    if (!user) {
      res.clearCookie("token", getCookieOptions());
      return res.status(401).json({ message: "Session is invalid" });
    }

    req.user = user;
    next();
  } catch {
    res.clearCookie("token", getCookieOptions());
    return res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Forbidden: You do not have permission to access this resource.",
      });
    }
    next();
  };
};
