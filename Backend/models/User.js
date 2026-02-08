import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true, // 🆕 Ensures emails are always stored in lowercase
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    // 🆕 Role-based access control (RBAC)
    role: {
      type: String,
      enum: ["User", "Manager", "Admin"],
      default: "User",
    },
    avatar: {
      type: String, // image URL
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    // 🆕 References
    teams: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
      },
    ],
    projects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
      },
    ],
  },
  {
    timestamps: true,
  }
);

/**
 * ✅ CORRECT PRE-SAVE HOOK
 * Mongoose handles the promise return; no 'next' required.
 */
userSchema.pre("save", async function () {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified("password")) return;

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    throw new Error("Password hashing failed: " + error.message);
  }
});

/**
 * 🔐 PASSWORD MATCH METHOD
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  // Compares plain text input with the hashed password in DB
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;