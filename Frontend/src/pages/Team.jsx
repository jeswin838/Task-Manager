import { useState, useEffect, useContext } from "react";
import AuthContext from "../context/AuthContext.jsx";
import axios from "axios";
import { FiMail, FiShield, FiUserPlus, FiMoreVertical } from "react-icons/fi";
import Breadcrumbs from "../components/common/Breadcrumbs.jsx";

export default function Team() {
  const { user } = useContext(AuthContext);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/users", {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setMembers(res.data);
      } catch (err) {
        console.error("Failed to fetch team members", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, [user.token]);

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
      <Breadcrumbs paths={[{ name: "Home", link: "/dashboard" }, { name: "Team" }]} />

      <div className="flex justify-between items-end mb-8 mt-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Team Members</h1>
          <p className="text-slate-500 mt-1 text-lg font-medium">Manage your organization's workforce.</p>
        </div>
        <button className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-blue-700 transition flex items-center gap-2 shadow-lg shadow-blue-100">
          <FiUserPlus /> Invite Member
        </button>
      </div>

      <div className="bg-white border border-slate-100 rounded-[2.5rem] overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Member</th>
              <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Role</th>
              <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Email</th>
              <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {members.map((member) => (
              <tr key={member._id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                      {member.name.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-800">{member.name}</span>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-tighter ${
                    member.role === 'Admin' ? 'bg-purple-100 text-purple-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {member.role || "User"}
                  </span>
                </td>
                <td className="px-8 py-5 text-slate-500 font-medium">
                  {member.email}
                </td>
                <td className="px-8 py-5 text-right">
                  <button className="p-2 hover:bg-white hover:shadow-md rounded-xl transition text-slate-400 hover:text-slate-900">
                    <FiMoreVertical />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="p-20 text-center font-bold text-slate-400">Loading team...</div>}
      </div>
    </div>
  );
}