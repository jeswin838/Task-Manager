import mongoose from "mongoose";

const ticketSchema = mongoose.Schema(
  {
    // 🆕 JIRA IDENTIFIER (e.g., "WEB-1", "APP-42")
    ticketKey: {
      type: String,
      unique: true,
      index: true,
    },
    title: { 
      type: String, 
      required: [true, "A ticket must have a title"],
      trim: true 
    },
    description: { 
      type: String, 
      default: "" 
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Low",
    },
    status: {
      type: String,
      enum: ["To Do", "In Progress", "Done"],
      default: "To Do",
    },
    assignee: { 
      type: String 
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Project",
      index: true,
    },
    assigneeUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    watchers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    storyPoints: {
      type: Number,
      enum: [1, 2, 3, 5, 8, 13],
      default: null,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    labels: {
      type: [String],
      default: [],
    },
    originalEstimate: {
      type: Number, 
      default: 0,
    },
    timeSpent: {
      type: Number, 
      default: 0,
    },
    issueType: {
      type: String,
      enum: ["Story", "Task", "Bug", "Epic"],
      default: "Task"
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

/* ==========================================================
    VIRTUALS: CALCULATE REMAINING TIME
========================================================== */
ticketSchema.virtual('remainingEstimate').get(function() {
  if (!this.originalEstimate) return 0;
  return Math.max(0, this.originalEstimate - this.timeSpent);
});

/* ==========================================================
    MIDDLEWARE: FIXED AUTO-GENERATE TICKET KEY
========================================================== */
// REMOVED 'next' and changed to 'async' to solve the 500 crash
ticketSchema.pre("save", async function () {
  if (this.ticketKey) {
    this.ticketKey = this.ticketKey.toUpperCase().trim();
  }

  // Ensure watchers and labels are initialized as arrays to prevent .push errors
  if (!this.watchers) this.watchers = [];
  if (!this.labels) this.labels = [];
  
  // Logic finishes, Mongoose proceeds automatically because it's an async function
});

export default mongoose.model("Ticket", ticketSchema);