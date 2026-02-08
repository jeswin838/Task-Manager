import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeTeam } from "../middleware/roleMiddleware.js";
import {
  createTeam,
  getAllTeams,
  getTeamById,
  addTeamMember,
  removeTeamMember,
  updateTeam,
  deleteTeam,
} from "../controllers/teamController.js";

const router = express.Router();

// 🔐 All routes require authentication
router.use(protect);

// ================= TEAMS CRUD =================
router
  .route("/")
  .post(authorizeTeam("admin"), createTeam)
  .get(getAllTeams);

router
  .route("/:id")
  .get(getTeamById)
  .put(authorizeTeam("admin"), updateTeam)
  .delete(authorizeTeam("admin"), deleteTeam);

// ================= TEAM MEMBERS (✅ FIXED) =================
router
  .route("/:teamId/members")
  .post(authorizeTeam("admin"), addTeamMember);

router
  .route("/:teamId/members/:userId")
  .delete(authorizeTeam("admin"), removeTeamMember);

export default router;
