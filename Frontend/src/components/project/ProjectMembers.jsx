import { useState, useEffect } from "react";
import { addTeamMember, removeTeamMember } from "../../services/userService.js";

export default function ProjectMembers({ project, user, setProject }) {
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  // Helper to safely get the owner ID string
  const getOwnerId = () => {
    if (!project?.owner) return null;
    return typeof project.owner === "object" ? project.owner._id : project.owner;
  };

  const ownerId = getOwnerId();
  const isOwner = user?._id && ownerId === user._id;

  // DEBUG LOG: Run this to see why you might be getting a 403
  useEffect(() => {
    if (project && user) {
      console.log("--- Auth Debug ---");
      console.log("Project Owner ID:", ownerId);
      console.log("Logged-in User ID:", user._id);
      console.log("Is Owner?:", isOwner);
      console.log("------------------");
    }
  }, [project, user, ownerId, isOwner]);

  /* ================== ADD MEMBER ================== */
  const handleAddMember = async () => {
    if (!project?._id) return;

    const email = newMemberEmail.trim().toLowerCase();
    if (!email) return showMessage("Enter a valid email");

    setLoading(true);
    try {
      await addTeamMember(project._id, email, user.token);
      
      // Clear input and show success
      setNewMemberEmail("");
      showMessage("Member added successfully! Refresh to see changes.");
      
      // Optional: You could trigger a parent re-fetch here if you have a fetchProject function
    } catch (err) {
      console.error("Add member error:", err);
      showMessage(err.response?.data?.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  /* ================== REMOVE MEMBER ================== */
  const handleRemoveMember = async (member) => {
    if (!project?._id || !member?._id) {
      return showMessage("Invalid project or member data");
    }
    
    if (!window.confirm(`Are you sure you want to remove ${member.name || member.email}?`)) return;

    setLoading(true);
    try {
      // ✅ We pass user.token here to ensure it's in the headers
      const result = await removeTeamMember(project._id, member._id, user.token);

      // Locally update the UI list
      setProject((prev) => ({
        ...prev,
        teamMembers: (prev.teamMembers || []).filter(
          (m) => m._id !== member._id
        ),
      }));

      showMessage(result.message || "Member removed");
    } catch (err) {
      // ❗ This is where your 403 error is caught
      const errorText = err.response?.data?.message || "Access denied: 403";
      console.error("Remove member error detail:", errorText);
      showMessage(errorText);
    } finally {
      setLoading(false);
    }
  };

  /* ================== RENDER ================== */
  if (!project) return <p className="p-4 text-gray-500 text-center">Loading project members...</p>;

  const teamMembers = Array.isArray(project.teamMembers) ? project.teamMembers : [];

  return (
    <div className="bg-white border border-gray-200 p-6 rounded-xl shadow-sm mb-6 relative">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <span className="w-3 h-3 bg-indigo-500 rounded-full"></span>
          Team Members
          <span className="ml-2 text-sm font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {teamMembers.length}
          </span>
        </h2>
      </div>

      <div className="space-y-3 mb-6">
        {teamMembers.length === 0 ? (
          <p className="text-gray-400 italic text-sm text-center py-4 bg-gray-50 rounded-lg">
            No members assigned yet.
          </p>
        ) : (
          teamMembers.map((member) => (
            <div
              key={member._id || member.email}
              className="group flex items-center justify-between p-3 rounded-lg border border-transparent hover:border-gray-100 hover:bg-gray-50 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold uppercase">
                  {(member.name || member.email).substring(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-700">{member.name || "Invited User"}</p>
                  <p className="text-xs text-gray-400">{member.email}</p>
                </div>
                {/* Badge for Owner */}
                {member._id === ownerId && (
                  <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                    Owner
                  </span>
                )}
              </div>

              {/* Action: Only Owner can see the 'X' and cannot remove themselves */}
              {isOwner && member._id !== user._id && (
                <button
                  onClick={() => handleRemoveMember(member)}
                  className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove Member"
                >
                  <span className="text-lg font-bold">✕</span>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add member section - Only visible if isOwner is true */}
      {isOwner ? (
        <div className="bg-gray-50 p-4 rounded-lg border border-dashed border-gray-300">
          <label className="block text-xs font-bold text-gray-500 uppercase mb-3 tracking-wide">
            Invite to Project
          </label>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="colleague@company.com"
              value={newMemberEmail}
              onChange={(e) => setNewMemberEmail(e.target.value)}
              className="flex-1 bg-white border border-gray-300 p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
            <button
              onClick={handleAddMember}
              disabled={loading}
              className={`bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-indigo-700 active:transform active:scale-95 transition-all ${
                loading ? "opacity-50 cursor-wait" : ""
              }`}
            >
              {loading ? "Adding..." : "Invite"}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-xs text-center text-gray-400">
          Only the project owner can manage team members.
        </p>
      )}

      {/* Floating Notification */}
      {message && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-6 py-3 rounded-xl shadow-2xl z-[9999] animate-bounce-short">
          {message}
        </div>
      )}
    </div>
  );
}