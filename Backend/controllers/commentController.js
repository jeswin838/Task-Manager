import Comment from "../models/Comment.js";
import Ticket from "../models/Ticket.js";

/**
 * @desc    Add a new comment to a ticket
 * @route   POST /api/comments/:ticketId
 * @access  Private
 */
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { ticketId } = req.params;

    if (!text) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    // 1. Check if ticket exists
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    // 2. Create the comment
    const comment = await Comment.create({
      text,
      ticket: ticketId,
      user: req.user._id, // Assumes req.user is set by your protect middleware
    });

    // 3. Populate user info (name/avatar) before sending back to frontend
    const populatedComment = await Comment.findById(comment._id).populate(
      "user",
      "name email"
    );

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Get all comments for a specific ticket
 * @route   GET /api/comments/:ticketId
 * @access  Private
 */
export const getCommentsByTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;

    const comments = await Comment.find({ ticket: ticketId })
      .populate("user", "name email")
      .sort({ createdAt: -1 }); // Newest comments first

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Delete a comment
 * @route   DELETE /api/comments/:id
 * @access  Private (Owner only)
 */
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if the user is the one who wrote the comment
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "User not authorized to delete this" });
    }

    await comment.deleteOne();
    res.json({ message: "Comment removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};