import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  status: { 
    type: String, 
    enum: ["To Do", "In Progress", "Done"], 
    default: "To Do" 
  },
  priority: { 
    type: String, 
    enum: ["Low", "Medium", "High", "Highest"], 
    default: "Medium" 
  },
  project: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Project", 
    required: true 
  },
  assignee: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  },
  reporter: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  },
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

export default mongoose.model("Task", taskSchema);