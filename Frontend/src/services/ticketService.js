import axios from "axios";

const API_URL = "http://localhost:5000/api/tickets";

// CREATE ticket
export const createTicket = async (projectId, data, token) => {
  if (!projectId) throw new Error("Project ID is required");

  // Send all required fields
  const body = {
    projectId,
    title: data.title,
    description: data.description,
    priority: data.priority || "Low",
    status: data.status || "To Do",
    assignee: data.assignee || "",
  };

  const res = await axios.post("http://localhost:5000/api/tickets", body, {
    headers: { Authorization: `Bearer ${token}` },
  });

  return res.data;
};

// GET tickets for a project
export const getTickets = async (projectId, token) => {
  const res = await axios.get(`${API_URL}/project/${projectId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

// UPDATE ticket
export const updateTicket = async (ticketId, ticketData, token) => {
  const res = await axios.put(`${API_URL}/${ticketId}`, ticketData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  return res.data;
};

// DELETE ticket
export const deleteTicket = async (ticketId, token) => {
  const res = await axios.delete(`${API_URL}/${ticketId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};
