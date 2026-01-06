import jwt from "jsonwebtoken"; 
import dotenv from "dotenv";
dotenv.config();

export const verifyAccessToken = (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) return res.status(401).json({ ok: false, message: "Not authorized" });

  jwt.verify(token, process.env.JWT_ACCESS_SECRET, (err, user) => {
    if (err) return res.status(403).json({ ok: false, message: "Token expired" });
    req.user = user;
    next();
  });
};

export const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ ok: false, message: "Admin access only" });
  next();
};
