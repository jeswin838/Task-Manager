import Ticket from "../models/Ticket.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

// @desc    Create a new ticket with Jira-style Auto-Increment Key
export const createTicket = async (req, res) => {
  try {
    const { projectId, title } = req.body;
    
    if (!projectId || !title) {
      return res.status(400).json({ message: "Project ID and Title are required" });
    }

    // Optional: Get project to create a Jira-style key (e.g., "WEB-10")
    const project = await Project.findById(projectId);
    const ticketCount = await Ticket.countDocuments({ projectId });
    const ticketKey = project?.key ? `${project.key}-${ticketCount + 1}` : `TASK-${ticketCount + 1}`;

    const ticketData = {
      ...req.body,
      ticketKey, // Adding a unique identifier for Jira feel
      reporter: req.user?._id || null,
    };

    const ticket = await Ticket.create(ticketData);
    
    // Populate reporter before sending back
    const populatedTicket = await ticket.populate("reporter", "name email avatar");
    
    res.status(201).json(populatedTicket);
  } catch (err) {
    console.error("Create Ticket Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

// @desc    Get all tickets for a project (For Kanban Board)
export const getTicketsByProject = async (req, res) => {
  const { projectId } = req.params;
  
  try {
    const tickets = await Ticket.find({ projectId })
      .populate("assigneeUser", "name email avatar")
      .populate("reporter", "name email avatar")
      .populate("watchers", "name email avatar")
      .sort({ createdAt: -1 }); // Newest first

    res.status(200).json(tickets);
  } catch (err) {
    console.error("Get Tickets Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Update ticket (Handles Status changes for Drag & Drop)
export const updateTicket = async (req, res) => {
  try {
    // If updating time spent, we calculate the remaining estimate automatically
    if (req.body.timeSpent && req.body.originalEstimate) {
      req.body.remainingEstimate = Math.max(0, req.body.originalEstimate - req.body.timeSpent);
    }

    const ticket = await Ticket.findByIdAndUpdate(
        req.params.id, 
        req.body, 
        { new: true, runValidators: true }
    ).populate("assigneeUser reporter watchers", "name email avatar");

    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    
    res.status(200).json(ticket);
  } catch (err) {
    console.error("Update Ticket Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Assign ticket to user
export const assignTicket = async (req, res) => {
  const { assigneeId, assigneeName } = req.body; 

  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    // Sync both legacy string and new object ID
    ticket.assignee = assigneeName || ticket.assignee;
    ticket.assigneeUser = assigneeId || null;

    await ticket.save();
    const updated = await ticket.populate("assigneeUser", "name email avatar");
    
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Delete ticket
// backend/controllers/ticketController.js

export const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }

    // Optional: Check if the user is the reporter or an Admin
    // if (ticket.reporter.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
    //   return res.status(401).json({ message: "Not authorized to delete this ticket" });
    // }

    await ticket.deleteOne();
    res.json({ message: "Ticket deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Add/Remove Watcher Toggle
export const toggleWatcher = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    const userId = req.body.userId;

    const isWatching = ticket.watchers.includes(userId);
    
    if (isWatching) {
        ticket.watchers = ticket.watchers.filter(id => id.toString() !== userId.toString());
    } else {
        ticket.watchers.push(userId);
    }

    await ticket.save();
    res.status(200).json(ticket);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};