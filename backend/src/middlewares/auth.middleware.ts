import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const protect = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    // Check whether token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing",
      });
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

   const decoded = jwt.verify(token, secret);

if (typeof decoded === 'string' || decoded.role !== 'admin') {
    return res.status(403).json({
        success: false,
        message: 'Admin access required'
    });
}

res.locals.user = decoded;

next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
