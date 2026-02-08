import Team from "../models/Team.js";
import Project from "../models/Project.js";

/* =========================
   PROJECT ROLE AUTH
========================= */
export const authorizeProject = (requiredRole) => {
  return async (req, res, next) => {
    try {
      const projectId =
        req.params.projectId ||
        req.params.id ||
        req.body.projectId;

      if (!projectId) {
        return res.status(400).json({ message: "Project ID required" });
      }

      const project = await Project.findById(projectId);

      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }

      // 1. 👑 SUPERPOWER: If the user is the Project Owner, they pass everything
      if (project.owner && project.owner.toString() === req.user._id.toString()) {
        return next();
      }

      // 2. Find member in the array
      // We check for both populated and unpopulated 'user' field safely
      const member = project.members.find((m) => {
        const memberId = m.user._id ? m.user._id.toString() : m.user.toString();
        return memberId === req.user._id.toString();
      });

      if (!member) {
        return res.status(403).json({ message: "Access denied: You are not a member of this project" });
      }

      // 3. Hierarchy Check
      const rolesHierarchy = ["viewer", "member", "manager", "admin"];
      const userRoleIndex = rolesHierarchy.indexOf(member.role);
      const requiredRoleIndex = rolesHierarchy.indexOf(requiredRole);

      if (userRoleIndex < requiredRoleIndex) {
        return res.status(403).json({ message: "Insufficient permissions for this action" });
      }

      next();
    } catch (err) {
      console.error("Authorize Project Error:", err);
      res.status(500).json({ message: "Server error in authorization" });
    }
  };
};

/* =========================
   TEAM ROLE AUTH
========================= */
export const authorizeTeam = (requiredRole) => {
  return async (req, res, next) => {
    try {
      const teamId =
        req.params.teamId ||
        req.params.id ||
        req.body.teamId;

      if (!teamId) {
        return res.status(400).json({ message: "Team ID required" });
      }

      const team = await Team.findById(teamId);

      if (!team) {
        return res.status(404).json({ message: "Team not found" });
      }

      // 👑 Check Team Owner superpower
      if (team.owner && team.owner.toString() === req.user._id.toString()) {
        return next();
      }

      const member = team.members.find((m) => {
        const memberId = m.user._id ? m.user._id.toString() : m.user.toString();
        return memberId === req.user._id.toString();
      });

      if (!member) {
        return res.status(403).json({ message: "Access denied: Not a team member" });
      }

      const rolesHierarchy = ["viewer", "member", "manager", "admin"];
      
      if (
        rolesHierarchy.indexOf(member.role) <
        rolesHierarchy.indexOf(requiredRole)
      ) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      next();
    } catch (err) {
      console.error("Authorize Team Error:", err);
      res.status(500).json({ message: "Server error" });
    }
  };
};