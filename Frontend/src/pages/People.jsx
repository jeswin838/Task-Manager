import { useEffect, useState, useContext, useMemo } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext.jsx";
import Breadcrumbs from "../components/common/Breadcrumbs.jsx";
import { FiEdit2, FiTrash2, FiUser, FiShield } from "react-icons/fi";

export default function People() {
  const { user: currentUser } = useContext(AuthContext);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [newRole, setNewRole] = useState("member");

  const fetchTeams = async () => {
    if (!currentUser?.token) return;
    try {
      setLoading(true);
      const { data } = await axios.get("http://localhost:5000/api/teams", {
        headers: { Authorization: `Bearer ${currentUser.token}` },
        withCredentials: true,
      });
      setTeams(data);
    } catch (err) {
      console.error("Fetch Teams Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [currentUser]);

  // 🔹 Memoized User Aggregation
  const users = useMemo(() => {
    const userMap = {};
    teams.forEach((team) => {
      team.members.forEach((m) => {
        if (!m.user) return;
        if (!userMap[m.user._id]) {
          userMap[m.user._id] = {
            ...m.user,
            roles: [{ teamName: team.name, role: m.role, teamId: team._id }],
          };
        } else {
          userMap[m.user._id].roles.push({
            teamName: team.name,
            role: m.role,
            teamId: team._id,
          });
        }
      });
    });
    return Object.values(userMap);
  }, [teams]);

  const handleUpdateRole = async () => {
    try {
      await axios.post(
        `http://localhost:5000/api/teams/${selectedTeam}/members`,
        { userId: selectedUser, role: newRole },
        { headers: { Authorization: `Bearer ${currentUser.token}` }, withCredentials: true }
      );
      fetchTeams();
      setShowRoleModal(false);
    } catch (err) {
      alert("Error updating role");
    }
  };

  const handleRemoveFromTeam = async (teamId, userId) => {
    if (!window.confirm("Remove this user from the team?")) return;
    try {
      await axios.delete(
        `http://localhost:5000/api/teams/${teamId}/members/${userId}`,
        { headers: { Authorization: `Bearer ${currentUser.token}` }, withCredentials: true }
      );
      fetchTeams();
    } catch (err) {
      console.error("Remove User Error:", err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
      <Breadcrumbs paths={[{ name: "Home", link: "/dashboard" }, { name: "People" }]} />

      <div className="mb-10 mt-4">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">People</h1>
        <p className="text-slate-500 mt-1 text-lg font-medium">Manage team members and their access levels.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-[2rem]"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((u) => (
            <div
              key={u._id}
              className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 group"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="relative">
                  {u.avatar ? (
                    <img src={u.avatar} alt={u.name} className="w-14 h-14 rounded-2xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-xl font-bold">
                      {u.name.charAt(0)}
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-4 border-white rounded-full"></div>
                </div>
                <div>
                  <h2 className="font-bold text-slate-900 text-lg leading-tight">{u.name}</h2>
                  <p className="text-slate-400 text-sm">{u.email}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Team Assignments</p>
                {u.roles.map((r, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-transparent hover:border-slate-200 transition-all">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-500">{r.teamName}</span>
                      <span className="text-[10px] text-blue-600 font-black uppercase tracking-tighter">{r.role}</span>
                    </div>

                    {(currentUser?.role === "Admin" || currentUser?.role === "admin") && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setSelectedUser(u._id);
                            setSelectedTeam(r.teamId);
                            setNewRole(r.role);
                            setShowRoleModal(true);
                          }}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <FiEdit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleRemoveFromTeam(r.teamId, u._id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 🏗️ Role Update Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white p-8 rounded-[2.5rem] w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
              <FiShield size={24} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-1">Update Access</h2>
            <p className="text-slate-500 text-sm mb-6">Change user permissions for this team.</p>
            
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all font-bold text-slate-800 mb-6"
            >
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>

            <div className="flex gap-3">
              <button onClick={() => setShowRoleModal(false)} className="flex-1 px-4 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl transition">
                Cancel
              </button>
              <button onClick={handleUpdateRole} className="flex-1 bg-slate-900 text-white px-4 py-3 rounded-xl font-bold hover:bg-black transition-all">
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}