import { useEffect, useState, useContext } from "react";
import AuthContext from "../context/AuthContext.jsx";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../services/projectService.js";
import { useNavigate } from "react-router-dom";
import Breadcrumbs from "../components/common/Breadcrumbs.jsx";
import ProjectCard from "../components/dashboard/ProjectCard.jsx";
import { FiPlus, FiFolderPlus } from "react-icons/fi";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formProject, setFormProject] = useState({ title: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

  // Helper: backend 'name' to frontend 'title'
  const mapProject = (p) => ({
    ...p,
    title: p?.name || "Untitled Project",
  });

  const fetchProjects = async () => {
    if (!user?.token) return;
    setLoading(true);
    try {
      const data = await getProjects(user.token);
      setProjects(Array.isArray(data) ? data.map(mapProject) : []);
    } catch (err) {
      console.error("Fetch projects error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [user]);

  const handleOpenNew = () => {
    setEditingProject(null);
    setFormProject({ title: "", description: "" });
    setShowModal(true);
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormProject({
      title: project.title || project.name,
      description: project.description || "",
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProject(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formProject.title.trim()) return alert("Title is required");

    const payload = {
      name: formProject.title.trim(),
      description: formProject.description.trim(),
    };

    setIsSubmitting(true);
    try {
      if (editingProject) {
        const updated = await updateProject(editingProject._id, payload, user.token);
        setProjects((prev) =>
          prev.map((p) => (p._id === updated._id ? mapProject(updated) : p))
        );
      } else {
        const created = await createProject(payload, user.token);
        setProjects((prev) => [...prev, mapProject(created)]);
      }
      handleCloseModal();
    } catch (err) {
      console.error("Submit Error:", err);
      alert(err.message || "Failed to save project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this project permanently?")) return;
    try {
      await deleteProject(id, user.token);
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  if (!user) return null; // Let ProtectedRoute handle redirects

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
      {/* 🧭 Header & Navigation */}
      <Breadcrumbs paths={[{ name: "Home", link: "/dashboard" }, { name: "Dashboard" }]} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 mt-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            Projects
          </h1>
          <p className="text-slate-500 mt-1 text-lg font-medium">
            Welcome back, {user.name?.split(" ")[0] || "User"}
          </p>
        </div>
        
        <button
          onClick={handleOpenNew}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-2xl shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center gap-2 font-bold active:scale-95"
        >
          <FiPlus className="text-xl" /> Create Project
        </button>
      </div>

      {/* 📊 Content Area */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 bg-slate-200 animate-pulse rounded-3xl"></div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-slate-200 p-16 rounded-[2rem] text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
            <FiFolderPlus className="text-4xl text-slate-300" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800">Start your first project</h3>
          <p className="text-slate-500 mt-2 max-w-sm">
            Create a workspace to manage tasks, collaborate with your team, and track progress.
          </p>
          <button
            onClick={handleOpenNew}
            className="mt-8 text-blue-600 font-bold hover:underline"
          >
            Click here to begin
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {projects.map((proj, index) => (
            <div 
              key={proj._id} 
              className="animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-both"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <ProjectCard
                project={proj}
                onOpen={() => navigate(`/projects/${proj._id}`)}
                onEdit={() => handleEdit(proj)}
                onDelete={() => handleDelete(proj._id)}
              />
            </div>
          ))}
        </div>
      )}

      {/* 🏗️ Project Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
          <div 
            className="bg-white p-8 rounded-[2.5rem] w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-3xl font-black text-slate-900 mb-2">
              {editingProject ? "Edit Project" : "New Project"}
            </h2>
            <p className="text-slate-500 mb-8">Define your workspace details.</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">
                  Project Title
                </label>
                <input
                  value={formProject.title}
                  onChange={(e) => setFormProject({ ...formProject, title: e.target.value })}
                  className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-slate-900"
                  placeholder="e.g. Website Redesign"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 ml-1">
                  Description
                </label>
                <textarea
                  value={formProject.description}
                  onChange={(e) => setFormProject({ ...formProject, description: e.target.value })}
                  className="w-full bg-slate-50 border-2 border-transparent p-4 rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all font-medium text-slate-900 min-h-[120px]"
                  placeholder="What's the goal of this project?"
                  rows={4}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 px-6 py-4 text-slate-500 font-bold hover:bg-slate-100 rounded-2xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold hover:bg-black transition-all disabled:opacity-50 active:scale-95 shadow-lg"
                >
                  {isSubmitting ? "Saving..." : editingProject ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}