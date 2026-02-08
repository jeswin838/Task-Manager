import express from "express";
import dotenv from "dotenv";
import cors from "cors"; 
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import userRoutes from './routes/userRoutes.js';
// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

/**
 * MIDDLEWARE
 */

// 1. CORS - MUST be defined before any routes
// This allows your React app (Port 5173) to send the JWT Token
app.use(cors({
  origin: "http://localhost:5173", 
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"] 
}));

// 2. Body Parser
app.use(express.json());

/**
 * ROUTES
 */
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/teams", teamRoutes);
app.use('/api/users', userRoutes);
import taskRoutes from './routes/taskRoutes.js';

// Health Check Route
app.get("/", (req, res) => res.send("Backend Running"));
app.use('/api/tasks', taskRoutes);
app.use("/api/comments", commentRoutes);

/**
 * ERROR HANDLING
 */
// Error Middleware must be defined AFTER routes
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
