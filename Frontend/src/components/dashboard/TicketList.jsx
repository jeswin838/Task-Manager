import { useState, useEffect, useContext } from "react";
import { getTicketsByProject, deleteTicket } from "../../services/ticketService.js";
import AuthContext from "../../context/AuthContext.jsx";

export default function TicketList({ projectId }) {
  const { user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);

  const fetchTickets = async () => {
    try {
      const data = await getTicketsByProject(projectId, user.token);
      setTickets(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (projectId) fetchTickets();
  }, [projectId]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this ticket?")) return;
    await deleteTicket(id, user.token);
    fetchTickets();
  };

  return (
    <div className="space-y-3 mt-4">
      {tickets.map((t) => (
        <div key={t._id} className="border p-3 rounded flex justify-between items-center">
          <div>
            <h4 className="font-bold">{t.title}</h4>
            <p>Status: {t.status} | Priority: {t.priority}</p>
            <p>Assignee: {t.assignee?.name || "Unassigned"}</p>
          </div>
          <button onClick={() => handleDelete(t._id)} className="bg-red-500 text-white p-1 rounded">
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
