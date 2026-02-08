import { useState, useContext } from "react";
import { createTicket } from "../../services/ticketService.js";
import AuthContext from "../../context/AuthContext.jsx";

export default function TicketForm({ projectId, onCreated }) {
  const { user } = useContext(AuthContext);
  const [form, setForm] = useState({ title: "", description: "", priority: "Low" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createTicket({ ...form, projectId }, user.token);
      setForm({ title: "", description: "", priority: "Low" });
      if (onCreated) onCreated();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border p-3 rounded space-y-2 mt-4">
      <input
        name="title"
        placeholder="Title"
        value={form.title}
        onChange={handleChange}
        className="border p-2 rounded w-full"
      />
      <textarea
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
        className="border p-2 rounded w-full"
      />
      <select name="priority" value={form.priority} onChange={handleChange} className="border p-2 rounded w-full">
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
      <button type="submit" className="bg-green-500 text-white p-2 rounded w-full">Create Ticket</button>
    </form>
  );
}
