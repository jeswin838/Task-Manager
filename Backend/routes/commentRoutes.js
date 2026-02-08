import express from "express";
import { addComment, getCommentsByTicket, deleteComment } from "../controllers/commentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/:ticketId")
  .get(protect, getCommentsByTicket)
  .post(protect, addComment);

router.delete("/:id", protect, deleteComment);

export default router;