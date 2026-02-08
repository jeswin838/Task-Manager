import { useState, useContext, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import AuthContext from "../../context/AuthContext.jsx";
import {
  FiHome,
  FiUsers,
  FiSettings,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiUser,
} from "react-icons/fi";

export default function Sidebar() {
  const { user } = useContext(AuthContext);
  const [collapsed, setCollapsed] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState({});
  const location = useLocation();

  const userRole = user?.role || "User";

  useEffect(() => {
    // 💡 Removed project auto-open logic
    if (location.pathname.startsWith("/teams")) {
      setOpenSubmenus((prev) => ({ ...prev, Teams: true }));
    }
  }, [location.pathname]);

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <FiHome /> },
    
    // 👥 Teams Section (Visible to Admins/Managers)
    ...(userRole === "Admin" || userRole === "manager"
      ? [
          {
            name: "Teams",
            path: "/teams",
            icon: <FiUsers />,
            submenu: [
              { name: "All Teams", path: "/teams" },
              { name: "My Teams", path: "/teams/my-teams" },
              { name: "Create Team", path: "/teams/add" },
            ],
          },
          {
            name: "People",
            path: "/people",
            icon: <FiUser />,
            submenu: [
              { name: "All People", path: "/people" },
              { name: "Add Person", path: "/people/add" },
            ],
          },
        ]
      : []),
    { name: "Settings", path: "/settings", icon: <FiSettings /> },
  ];

  const toggleSubmenu = (name) => {
    if (collapsed) setCollapsed(false);
    setOpenSubmenus((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  return (
    <>
      <style>
        {`
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}
      </style>

      <aside
        className={`bg-slate-900 text-white h-screen sticky top-0 p-4 flex flex-col shadow-xl transition-all duration-300 ease-in-out z-40 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex items-center justify-between mb-8 px-2">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/50">
                P
              </div>
              <h1 className="text-lg font-black tracking-tighter uppercase">Manager</h1>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
          </button>
        </div>

        <nav className="flex flex-col gap-2 flex-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => {
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            const isSubmenuOpen = openSubmenus[item.name];
            const isActive = location.pathname.startsWith(item.path);

            return (
              <div key={item.name} className="w-full">
                {hasSubmenu ? (
                  <button
                    onClick={() => toggleSubmenu(item.name)}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl transition-all ${
                      isActive 
                        ? "bg-blue-600/10 text-blue-400" 
                        : "hover:bg-slate-800 text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{item.icon}</span>
                      {!collapsed && <span className="font-medium">{item.name}</span>}
                    </div>
                    {!collapsed && (
                      <span className="text-xs transition-transform duration-200">
                        {isSubmenuOpen ? <FiChevronUp /> : <FiChevronDown />}
                      </span>
                    )}
                  </button>
                ) : (
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center gap-3 p-3 rounded-xl transition-all ${
                        isActive
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
                          : "hover:bg-slate-800 text-slate-400 hover:text-white"
                      }`
                    }
                  >
                    <span className="text-xl">{item.icon}</span>
                    {!collapsed && <span className="font-medium">{item.name}</span>}
                  </NavLink>
                )}

                {hasSubmenu && isSubmenuOpen && !collapsed && (
                  <div className="flex flex-col ml-10 mt-2 gap-1 border-l border-slate-700 pl-2 animate-in slide-in-from-top-1 duration-200">
                    {item.submenu.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        end
                        className={({ isActive }) =>
                          `p-2 rounded-lg transition-all text-sm ${
                            isActive
                              ? "text-blue-400 font-bold bg-blue-400/5"
                              : "text-slate-500 hover:text-white hover:bg-slate-800"
                          }`
                        }
                      >
                        {sub.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className={`mt-auto pt-6 border-t border-slate-800 ${collapsed ? "flex justify-center" : ""}`}>
          <div className="flex items-center gap-3 px-2 group cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md group-hover:scale-110 transition-transform">
              {user?.name?.charAt(0) || "U"}
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate text-slate-100">{user?.name || "User"}</p>
                <p className="text-[10px] uppercase tracking-widest text-blue-500 font-black">
                  {userRole}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}