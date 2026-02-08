import { useState, useContext, useEffect } from "react";
import AuthContext from "../context/AuthContext.jsx";
import Breadcrumbs from "../components/common/Breadcrumbs.jsx";
import { updateProfile, changePassword } from "../services/userService.js"; // Ensure these are exported in userService.js
import { FiUser, FiLock, FiBell, FiShield, FiSave, FiCamera, FiLoader } from "react-icons/fi";

export default function Settings() {
  const { user, setUser } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  
  // Profile State
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "User",
  });

  // Security State
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
  });

  // Sync profile data if user context updates
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "User",
      });
    }
  }, [user]);

const handleSaveProfile = async (e) => {
  e.preventDefault();
  setLoading(true);
  try {
    const updatedUser = await updateProfile({ name: profileData.name }, user.token);
    
    const newUserContext = { ...user, name: updatedUser.name };
    setUser(newUserContext);
    localStorage.setItem("user", JSON.stringify(newUserContext));
    
    alert("Profile updated successfully!");
  } catch (err) {
    // 🔥 Look at the error object in the console!
    console.log("Caught Error in UI:", err); 
    alert(err.message || "Failed to update profile");
  } finally {
    setLoading(false);
  }
};

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await changePassword(passwordData, user.token);
      alert("Password updated successfully!");
      setPasswordData({ currentPassword: "", newPassword: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: <FiUser /> },
    { id: "security", label: "Security", icon: <FiLock /> },
    { id: "notifications", label: "Notifications", icon: <FiBell /> },
  ];

  return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500">
      <Breadcrumbs paths={[{ name: "Home", link: "/dashboard" }, { name: "Settings" }]} />

      <div className="mb-10 mt-4">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 mt-1 text-lg font-medium">Manage your account preferences and security.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* --- Sidebar Tabs --- */}
        <aside className="w-full md:w-64 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </aside>

        {/* --- Main Content Area --- */}
        <main className="flex-1 bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm min-h-[500px]">
          {activeTab === "profile" && (
            <section className="animate-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-black text-slate-900 mb-6">Profile Information</h2>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="relative group">
                  <div className="w-24 h-24 bg-slate-100 rounded-[2rem] flex items-center justify-center text-3xl font-bold text-blue-600 border-4 border-white shadow-md">
                    {profileData.name.charAt(0)}
                  </div>
                  <button className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-2 rounded-xl shadow-lg hover:scale-110 transition">
                    <FiCamera size={16} />
                  </button>
                </div>
                <div>
                  <h3 className="font-bold text-slate-800">Your Avatar</h3>
                  <p className="text-sm text-slate-400">Allowed JPG, GIF or PNG. Max size of 800kB</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all font-medium"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      className="w-full bg-slate-100 border-2 border-transparent p-4 rounded-2xl text-slate-500 cursor-not-allowed outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">User Role</label>
                  <div className="flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-3 rounded-xl w-fit font-bold text-sm">
                    <FiShield />
                    {profileData.role}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-black transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                  >
                    {loading ? <FiLoader className="animate-spin" /> : <FiSave />} 
                    {loading ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeTab === "security" && (
            <section className="animate-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-black text-slate-900 mb-2">Security Settings</h2>
              <p className="text-slate-500 mb-8 text-sm">Update your password to keep your account secure.</p>
              
              <form onSubmit={handleUpdatePassword} className="space-y-6 max-w-md">
                <div>
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Current Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all" 
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">New Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all" 
                    required
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg disabled:opacity-50"
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </section>
          )}

          {activeTab === "notifications" && (
            <section className="animate-in slide-in-from-right-4 duration-300">
              <h2 className="text-2xl font-black text-slate-900 mb-6">Email Notifications</h2>
              <div className="space-y-4">
                {[
                  { title: "New Ticket assigned", desc: "Get notified when a manager assigns you a ticket." },
                  { title: "Project updates", desc: "Weekly summary of project progress." },
                  { title: "System alerts", desc: "Security and system maintenance notifications." }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">{item.title}</p>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <input type="checkbox" defaultChecked className="w-6 h-6 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
