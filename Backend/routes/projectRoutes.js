import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addTeamMember,
  removeTeamMember,
  getProjectsByStatus,
} from "../controllers/projectController.js";

import { authorizeProject } from "../middleware/roleMiddleware.js";

const router = express.Router();

/* PROJECT LIST */
router.route("/")
  .post(protect, createProject)
  .get(protect, getProjects);

/* PROJECTS BY STATUS */
router.get("/status/:status", protect, getProjectsByStatus);

/* SINGLE PROJECT */
router.route("/:id")
  .get(protect, getProjectById)
  .put(protect, authorizeProject("manager"), updateProject)
  .delete(protect, deleteProject);

/* PROJECT MEMBERS (JIRA STYLE) */
router.post(
  "/:projectId/members",
  protect,
  authorizeProject("manager"),
  addTeamMember
);

router.delete(
  "/:projectId/members/:userId",
  protect,
  authorizeProject("manager"),
  removeTeamMember
);

export default router;
