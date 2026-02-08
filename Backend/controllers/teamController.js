import Team from "../models/Team.js";
import User from "../models/User.js";

// Create a new team
export const createTeam = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: "Team name is required" });

    const team = await Team.create({
      name,
      description,
      createdBy: req.user?._id, // auth middleware sets req.user
      members: [
        {
          user: req.user?._id,
          role: "admin",
        },
      ],
    });

    res.status(201).json(team);
  } catch (err) {
    console.error("Create Team Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

// Get all teams
export const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("members.user", "name email avatar")
      .populate("createdBy", "name email avatar");

    res.status(200).json(teams);
  } catch (err) {
    console.error("Get Teams Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

// Get single team
export const getTeamById = async (req, res) => {
  const { id } = req.params;
  try {
    const team = await Team.findById(id)
      .populate("members.user", "name email avatar")
      .populate("createdBy", "name email avatar");

    if (!team) return res.status(404).json({ message: "Team not found" });

    res.status(200).json(team);
  } catch (err) {
    console.error("Get Team Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

// Add member to team
export const addTeamMember = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    const userExists = await User.findById(userId);
    if (!userExists) {
      return res.status(404).json({ message: "User not found" });
    }

    const alreadyMember = team.members.some(
      (m) => m.user.toString() === userId
    );

    if (alreadyMember) {
      return res.status(400).json({ message: "User already in team" });
    }

    team.members.push({ user: userId });
    await team.save();

    res.status(201).json({
      message: "Team member added successfully",
      team,
    });
  } catch (error) {
    console.error("Add Team Member Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ❌ REMOVE MEMBER
export const removeTeamMember = async (req, res) => {
  try {
    const { teamId, userId } = req.params;

    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    const beforeCount = team.members.length;

    team.members = team.members.filter(
      (m) => m.user.toString() !== userId
    );

    if (team.members.length === beforeCount) {
      return res.status(404).json({ message: "User not in team" });
    }

    await team.save();

    res.json({
      message: "Team member removed successfully",
      team,
    });
  } catch (error) {
    console.error("Remove Team Member Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update team (name, description, active status)
export const updateTeam = async (req, res) => {
  const { id } = req.params;
  const { name, description, isActive } = req.body;

  try {
    const team = await Team.findById(id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    
    if (name) team.name = name;
    if (description) team.description = description;
    if (typeof isActive === "boolean") team.isActive = isActive;

    await team.save();
    await team.populate("members.user", "name email avatar");

    res.status(200).json(team);
  } catch (err) {
    console.error("Update Team Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};

// Delete team
export const deleteTeam = async (req, res) => {
  const { id } = req.params;
  try {
    const team = await Team.findByIdAndDelete(id);
    if (!team) return res.status(404).json({ message: "Team not found" });

    res.status(200).json({ message: "Team deleted successfully" });
  } catch (err) {
    console.error("Delete Team Error:", err);
    res.status(500).json({ message: err.message || "Server error" });
  }
};
