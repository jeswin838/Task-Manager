import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import AuthContext from "../context/AuthContext.jsx";

import ProjectMembers from "../components/project/ProjectMembers.jsx";
import KanbanBoard from "../components/dashboard/KanbanBoard.jsx";
import { FiLayout, FiGrid, FiSend, FiTrash2 } from "react-icons/fi"; 
import {
  getTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from "../services/ticketService.js";
import { getUserByEmail } from "../services/userService.js";
import { getProject, addTeamMember, removeTeamMember } from "../services/projectService.js";
import { getComments, addComment } from "../services/commentService.js";

export default function ProjectDetails() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  // States
  const [project, setProject] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loadingProject, setLoadingProject] = useState(true);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [menuOpen, setMenuOpen] = useState({});
  const [editingTicket, setEditingTicket] = useState(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [viewMode, setViewMode] = useState("board");
  const [errorMessage, setErrorMessage] = useState("");

  const [formTicket, setFormTicket] = useState({
    title: "",
    description: "",
    priority: "Low",
    status: "To Do",
    assigneeUser: "",
    storyPoints: "",
    dueDate: "",
    originalEstimate: 0,
  });

  // ================== FETCH LOGIC ==================
  const fetchComments = async (ticketId) => {
    try {
      const data = await getComments(ticketId, user.token);
      setComments(data);
    } catch (err) {
      console.error("Failed to load comments");
    }
  };

  const fetchProject = async () => {
    if (!user) return;
    setLoadingProject(true);
    try {
      const projectData = await getProject(id, user.token);
      projectData.title = projectData.name || "Untitled Project";
      if (!Array.isArray(projectData.teamMembers)) projectData.teamMembers = [];
      setProject(projectData);
    } catch (err) {
      setErrorMessage("Unable to load project.");
    } finally {
      setLoadingProject(false);
    }
  };

  const fetchTickets = async () => {
    if (!user) return;
    setLoadingTickets(true);
    try {
      const data = await getTickets(id, user.token);
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      setTickets([]);
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    fetchProject();
    fetchTickets();
  }, [user, id]);

  // ================== HANDLERS ==================
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !editingTicket) return;

    try {
      const savedComment = await addComment(editingTicket._id, { text: newComment }, user.token);
      setComments((prev) => [savedComment, ...prev]);
      setNewComment(""); 
    } catch (err) {
      alert("Could not post comment");
    }
  };

  const openTicketModal = (ticket = null) => {
    if (!project) return;
    if (ticket) {
      setEditingTicket(ticket);
      setFormTicket({
        title: ticket.title || "",
        description: ticket.description || "",
        priority: ticket.priority || "Low",
        status: ticket.status || "To Do",
        assigneeUser: ticket.assigneeUser?._id || ticket.assigneeUser || "",
        storyPoints: ticket.storyPoints || "",
        dueDate: ticket.dueDate ? new Date(ticket.dueDate).toISOString().split('T')[0] : "",
        originalEstimate: ticket.originalEstimate || 0,
      });
      fetchComments(ticket._id);
    } else {
      setEditingTicket(null);
      setComments([]);
      setFormTicket({ title: "", description: "", priority: "Low", status: "To Do", assigneeUser: "", storyPoints: "", dueDate: "", originalEstimate: 0 });
    }
    setShowTicketModal(true);
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    try {
      const ticketData = {
        ...formTicket,
        storyPoints: formTicket.storyPoints ? Number(formTicket.storyPoints) : null,
        originalEstimate: Number(formTicket.originalEstimate),
        assigneeUser: formTicket.assigneeUser || null,
        reporter: user._id,
      };

      if (editingTicket) {
        const updated = await updateTicket(editingTicket._id, ticketData, user.token);
        if (updated) setTickets((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      } else {
        const created = await createTicket(id, ticketData, user.token);
        if (created) setTickets((prev) => [...prev, created]);
      }
      setShowTicketModal(false);
    } catch (err) {
      alert("Failed to save ticket.");
    }
  };

  const handleDeleteTicket = async (ticketId) => {
    if (!window.confirm("Are you sure? This action cannot be undone.")) return;
    try {
      await deleteTicket(ticketId, user.token);
      setTickets((prev) => prev.filter((t) => t._id !== ticketId));
      setShowTicketModal(false); // Close modal if deleting from inside edit
    } catch (err) { 
      console.error(err); 
      alert("Error deleting ticket");
    }
  };

  const handleAddMember = async (email) => {
    try {
      const addedMember = await addTeamMember(project._id, email, user.token);
      if (addedMember) fetchProject();
    } catch (err) { alert("Failed to add member"); }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await removeTeamMember(project._id, memberId, user.token);
      setProject((prev) => ({ ...prev, teamMembers: prev.teamMembers.filter((m) => m._id !== memberId) }));
    } catch (err) { console.error(err); }
  };

  // ================== RENDER ==================
  if (loadingProject) return <div className="p-10 text-center animate-pulse text-slate-400 font-bold">LOADING PROJECT...</div>;
  if (!project) return <div className="p-10 text-red-500 text-center">{errorMessage}</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-start border-b pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">{project.title}</h1>
          <p className="text-slate-500 mt-2 max-w-2xl">{project.description}</p>
        </div>
        
        <div className="flex gap-3">
            <div className="flex bg-slate-100 p-1 rounded-xl mr-4">
                <button onClick={() => setViewMode("board")} className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold transition ${viewMode === 'board' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}><FiLayout /> Board</button>
                <button onClick={() => setViewMode("grid")} className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold transition ${viewMode === 'grid' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}><FiGrid /> Grid</button>
            </div>
            <button onClick={() => openTicketModal()} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-bold shadow-lg shadow-blue-200 transition">+ Create Ticket</button>
        </div>
      </div>

      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
        <ProjectMembers project={project} user={user} setProject={setProject} addMember={handleAddMember} removeMember={handleRemoveMember} />
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-black text-slate-800">{viewMode === "board" ? "Project Board" : "Project Tickets"}</h2>
        {loadingTickets ? (
            <p className="text-slate-400">Loading tickets...</p>
        ) : (
            <>
                {viewMode === "board" && <KanbanBoard tasks={tickets} onTaskClick={openTicketModal} updateTaskStatus={updateTicket} token={user.token} />}
                {viewMode === "grid" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {tickets.map((t) => (
                            <div key={t._id} className="bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition relative group overflow-hidden">
                                <div className="p-5 cursor-pointer" onClick={() => openTicketModal(t)}>
                                    <h3 className="font-bold text-slate-800 line-clamp-1 pr-8">{t.title}</h3>
                                    <p className="text-slate-500 text-sm mt-1 line-clamp-2">{t.description}</p>
                                </div>
                                <button 
                                  className="absolute top-4 right-4 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-1"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTicket(t._id);
                                  }}
                                  title="Delete Ticket"
                                >
                                  <FiTrash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </>
        )}
      </div>

      {/* TICKET MODAL WITH COMMENTS */}
      {showTicketModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto border border-slate-100">
            <h2 className="text-2xl font-black mb-6 text-slate-800">{editingTicket ? "Edit Ticket" : "New Ticket"}</h2>
            
            <form onSubmit={handleSubmitTicket} className="space-y-4 mb-8">
              <input placeholder="Ticket Title" value={formTicket.title} onChange={(e) => setFormTicket(prev => ({ ...prev, title: e.target.value }))} className="w-full border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" required />
              <textarea placeholder="Description" value={formTicket.description} onChange={(e) => setFormTicket(prev => ({ ...prev, description: e.target.value }))} className="w-full border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-medium" rows={3} />
              
              <div className="grid grid-cols-2 gap-4">
                <select value={formTicket.priority} onChange={(e) => setFormTicket(prev => ({ ...prev, priority: e.target.value }))} className="border border-slate-200 p-2.5 rounded-xl font-bold bg-white">
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
                <select value={formTicket.status} onChange={(e) => setFormTicket(prev => ({ ...prev, status: e.target.value }))} className="border border-slate-200 p-2.5 rounded-xl font-bold bg-white">
                  <option>To Do</option><option>In Progress</option><option>Done</option>
                </select>
              </div>

              <div className="flex justify-between items-center gap-3 mt-6 pt-4 border-t border-slate-100">
                {editingTicket && (
                  <button 
                    type="button" 
                    onClick={() => handleDeleteTicket(editingTicket._id)} 
                    className="flex items-center gap-2 text-red-500 hover:text-red-700 font-bold text-sm transition px-3 py-2 rounded-lg hover:bg-red-50"
                  >
                    <FiTrash2 /> Delete
                  </button>
                )}
                <div className="flex gap-3 ml-auto">
                  <button type="button" onClick={() => setShowTicketModal(false)} className="px-6 py-2 rounded-xl border font-bold text-slate-500 hover:bg-slate-50 transition">Cancel</button>
                  <button type="submit" className="px-6 py-2 rounded-xl bg-blue-600 text-white font-black hover:bg-blue-700 shadow-lg shadow-blue-200 transition">{editingTicket ? "Save Changes" : "Create"}</button>
                </div>
              </div>
            </form>

            {/* COMMENTS SECTION */}
            {editingTicket && (
              <div className="mt-10 pt-6 border-t border-slate-100">
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-wider mb-4">Comments</h3>
                
                <form onSubmit={handleCommentSubmit} className="flex gap-3 mb-6">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center text-white text-[10px] font-bold">
                    {user.name?.charAt(0)}
                  </div>
                  <div className="flex-1 relative">
                    <textarea 
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..." 
                      className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                      rows="2" 
                    />
                    <button type="submit" className="absolute right-2 bottom-2 bg-slate-800 text-white p-1.5 rounded-lg hover:bg-slate-700 transition">
                      <FiSend />
                    </button>
                  </div>
                </form>

                <div className="space-y-4">
                  {comments.length > 0 ? (
                    comments.map((c) => (
                      <div key={c._id} className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-slate-600">
                           {c.user?.name?.charAt(0) || "U"}
                        </div>
                        <div className="bg-slate-50 p-3 rounded-2xl flex-1">
                          <div className="flex justify-between mb-1">
                            <span className="font-bold text-xs text-slate-900">{c.user?.name || "User"}</span>
                            <span className="text-[10px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">{c.text}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-xs text-slate-400 italic">No comments yet.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}