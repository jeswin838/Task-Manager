import Project from "../models/Project.js";
import User from "../models/User.js";

// Helper to handle both populated and unpopulated owners
const getOwnerId = (project) => {
  if (!project.owner) return null;
  return project.owner._id ? project.owner._id.toString() : project.owner.toString();
};

/* ======================= GET ALL PROJECTS ======================= */
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "name email")
      .populate("teamMembers", "name email")
      .populate("members.user", "name email");
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================= GET PROJECT BY ID ======================= */
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email")
      .populate("teamMembers", "name email")
      .populate("members.user", "name email");

    if (!project) return res.status(404).json({ message: "Project not found" });

    const ownerId = getOwnerId(project);
    const userId = req.user._id.toString();
    const isMember = project.teamMembers.some(m => m._id.toString() === userId);

    if (ownerId !== userId && !isMember) {
      return res.status(403).json({ message: "Not authorized to view this project" });
    }
    res.status(200).json(project);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================= CREATE PROJECT ======================= */

export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    // 1. Validation
    if (!name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    // 2. Create the project object
    // IMPORTANT: req.user comes from your protect middleware
    const project = new Project({
      name,
      description,
      owner: req.user._id, 
      members: [{ user: req.user._id, role: "manager" }],
      teamMembers: [req.user._id]
    });

    // 3. Save to MongoDB
    const createdProject = await project.save();
    
    res.status(201).json(createdProject);
  } catch (error) {
    console.error("DETAILED BACKEND ERROR:", error);
    res.status(500).json({ 
      message: "Server Error", 
      error: error.message // This helps you see the real cause in the browser
    });
  }
};

/* ======================= UPDATE PROJECT ======================= */
export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (getOwnerId(project) !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied: You are not the owner" });
    }

    Object.assign(project, req.body);
    const updatedProject = await project.save();
    res.status(200).json(updatedProject);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================= DELETE PROJECT ======================= */
export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (getOwnerId(project) !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied: You are not the owner" });
    }

    await project.deleteOne();
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================= ADD TEAM MEMBER ======================= */
export const addTeamMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email, role = "member" } = req.body;

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (getOwnerId(project) !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied: You are not the owner" });
    }

    const userToAdd = await User.findOne({ email: email.toLowerCase() });
    if (!userToAdd) return res.status(404).json({ message: "User not found" });

    if (project.teamMembers.some(id => id.toString() === userToAdd._id.toString())) {
      return res.status(400).json({ message: "User already in project" });
    }

    project.members.push({ user: userToAdd._id, role });
    project.teamMembers.push(userToAdd._id);

    await project.save();
    res.status(200).json({ message: "Member added successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================= REMOVE TEAM MEMBER ======================= */
export const removeTeamMember = async (req, res) => {
  try {
    const { projectId, userId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    if (getOwnerId(project) !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied: You are not the owner" });
    }

    project.teamMembers = project.teamMembers.filter(id => id.toString() !== userId);
    project.members = project.members.filter(m => m.user.toString() !== userId);

    await project.save();
    res.status(200).json({ message: "Member removed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================= GET BY STATUS ======================= */
export const getProjectsByStatus = async (req, res) => {
  try {
    const projects = await Project.find({ isActive: req.params.status === "active" })
      .populate("owner", "name email")
      .populate("teamMembers", "name email");
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};