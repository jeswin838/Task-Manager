import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

// Pages
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Projects from "./pages/Projects.jsx";
import ProjectDetails from "./pages/ProjectDetails.jsx";
import Team from "./pages/Team.jsx";
import People from "./pages/People.jsx";
import Settings from "./pages/Settings";
// Components
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import Navbar from "./components/layout/Navbar.jsx";

// 🔹 This internal component acts as your layout shell
const DashboardShell = () => (
  <div className="flex min-h-screen bg-slate-50">
    <Sidebar />
    <div className="flex-1 flex flex-col min-w-0">
      <Navbar />
      <main className="flex-1 p-4 md:p-8">
        <Outlet /> {/* This is where Dashboard, Team, etc. render */}
      </main>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- AUTH (No Sidebar) --- */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* --- DASHBOARD ROUTES (With Sidebar & Navbar) --- */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardShell />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/teams" element={<Team />} />
          <Route path="/people" element={<People />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* --- REDIRECTS --- */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;