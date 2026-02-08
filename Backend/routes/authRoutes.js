import express from "express";
import { registerUser, loginUser, getUsers } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js"; // Import your protector

const router = express.Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Private route - This fixes the 404 in Team.jsx
// It MUST be /users because the prefix in server.js is likely /api/auth
router.get("/users", protect, getUsers); 

export default router;