import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;

  // 1. Check if authorization header exists and starts with 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // 2. Extract token
      token = req.headers.authorization.split(" ")[1];

      // 3. Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 4. Attach user to request object (excluding password)
      // We use .lean() here for better performance if we only need the data
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User no longer exists" });
      }

      // 5. Move to the next middleware or controller
      next();
    } catch (error) {
      console.error("Auth Middleware Error:", error.message);
      
      // Handle specific JWT errors for clearer frontend feedback
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: "Session expired, please login again" });
      }
      
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  } else {
    // If no token is provided at all
    res.status(401).json({ message: "Access denied, no token provided" });
  }
};