const API_URL = "/api/comments";

export const getComments = async (ticketId, token) => {
  const res = await fetch(`${API_URL}/${ticketId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const addComment = async (ticketId, commentData, token) => {
  const res = await fetch(`${API_URL}/${ticketId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(commentData),
  });
  return res.json();
};