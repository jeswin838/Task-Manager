import mongoose from "mongoose";

const projectMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["manager", "member", "viewer"],
      default: "member",
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
    },
    // Jira-style Project Key (e.g., "WEB", "APP")
    key: {
      type: String,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    teamMembers: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    members: {
      type: [projectMemberSchema],
      default: [],
    },
    category: {
      type: String,
      enum: ["Software", "Business", "Marketing", "Other"],
      default: "Software",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

projectSchema.virtual('tickets', {
  ref: 'Ticket',
  localField: '_id',
  foreignField: 'project'
});

/* ==========================================================
    MIDDLEWARE: AUTO-GENERATE KEY & SYNC OWNER
========================================================== */

/* ==========================================================
    MIDDLEWARE: AUTO-GENERATE KEY & SYNC OWNER
========================================================== */

// 1. Removed 'next' from the arguments list
projectSchema.pre("save", async function () {
  // Auto-generate Key if not present
  if (!this.key && this.name) {
    this.key = this.name.substring(0, 3).toUpperCase();
  }

  // Ensure arrays exist
  if (!this.teamMembers) this.teamMembers = [];
  if (!this.members) this.members = [];

  if (this.owner) {
    const ownerIdStr = this.owner.toString();

    // Sync Owner to teamMembers
    const isOwnerInTeam = this.teamMembers.some(id => id.toString() === ownerIdStr);
    if (!isOwnerInTeam) {
      this.teamMembers.push(this.owner);
    }

    // Sync Owner to members
    const isOwnerInMembers = this.members.some(
      (m) => m.user && m.user.toString() === ownerIdStr
    );

    if (!isOwnerInMembers) {
      this.members.push({
        user: this.owner,
        role: "manager",
      });
    }
  }
  
  // 2. Removed next() - Mongoose knows to continue when this async function ends
});
const Project = mongoose.model("Project", projectSchema);
export default Project;