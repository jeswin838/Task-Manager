import express from "express";
import {
  createTicket,
  getTicketsByProject,
  updateTicket,
  deleteTicket,
  assignTicket,
  toggleWatcher, // Added this from the new controller logic
} from "../controllers/ticketController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * @route   POST /api/tickets
 * @desc    Create a new Jira issue
 */
router.post("/", protect, createTicket);

/**
 * @route   GET /api/tickets/project/:projectId
 * @desc    Get all tickets for the Kanban Board
 */
router.get("/project/:projectId", protect, getTicketsByProject);

/**
 * @route   PUT /api/tickets/:id
 * @desc    Update ticket details or move status (Drag & Drop)
 */
router.put("/:id", protect, updateTicket);

/**
 * @route   DELETE /api/tickets/:id
 * @desc    Delete a ticket
 */
router.delete("/:id", protect, deleteTicket);

/**
 * @route   PUT /api/tickets/:id/assign
 * @desc    Assign an issue to a specific user
 */
router.put("/:id/assign", protect, assignTicket);

/**
 * @route   PATCH /api/tickets/:id/watch
 * @desc    Toggle watching/unwatching an issue
 */
router.patch("/:id/watch", protect, toggleWatcher);

export default router;