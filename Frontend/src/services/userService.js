import axios from "axios";

const API_URL = "http://localhost:5000/api";

/* ========= SAFE TOKEN HELPER ========= */
// Ensures we always have a string, even if token is null/undefined
const getToken = (token) => {
  const activeToken = token || localStorage.getItem("token");
  return activeToken ? activeToken : "";
};

/* ================= ADD PROJECT MEMBER ================= */
export const addTeamMember = async (projectId, email, token) => {
  if (!projectId) throw new Error("Project ID is required");
  if (!email) throw new Error("Email is required");

  try {
    const res = await axios.post(
      `${API_URL}/projects/${projectId}/members`,
      { email },
      {
        headers: {
          Authorization: `Bearer ${getToken(token)}`,
        },
      }
    );

    return res.data;
  } catch (err) {
    const errorMessage = err.response?.data?.message || err.message;
    console.error("addTeamMember error:", errorMessage);
    throw err;
  }
};

/* ================= REMOVE PROJECT MEMBER ================= */
export const removeTeamMember = async (projectId, userId, token) => {
  if (!projectId) throw new Error("Project ID is required");
  if (!userId) throw new Error("User ID is required");

  const config = {
    headers: {
      Authorization: `Bearer ${getToken(token)}`,
    },
  };

  try {
    const res = await axios.delete(
      `${API_URL}/projects/${projectId}/members/${userId}`,
      config
    );
    return res.data;
  } catch (err) {
    // This will capture the "Access denied" message from your backend
    const errorMessage = err.response?.data?.message || err.message;
    console.error("removeTeamMember error:", errorMessage);
    throw err;
  }
};

/* ================= GET USER BY EMAIL ================= */
export const getUserByEmail = async (email, token) => {
  if (!email) throw new Error("Email is required");

  try {
    const res = await axios.get(`${API_URL}/users/email/${email}`, {
      headers: {
        Authorization: `Bearer ${getToken(token)}`,
      },
    });
    return res.data;
  } catch (err) {
    const errorMessage = err.response?.data?.message || err.message;
    console.error("getUserByEmail error:", errorMessage);
    throw err;
  }
};

/* ================= UPDATE USER PROFILE ================= */
export const updateProfile = async (userData, token) => {
  try {
    const res = await axios.put(
      `${API_URL}/users/profile`,
      userData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data;
  } catch (err) {
    // 🔥 Improved Error Handling: Log the full error to see what's happening
    console.error("Full Axios Error:", err);
    
    // Throw a clear message so the UI can catch it
    const message = err.response?.data?.message || err.message || "Unknown Error";
    throw new Error(message); 
  }
};
/* ================= CHANGE PASSWORD ================= */
export const changePassword = async (passwordData, token) => {
  try {
    const res = await axios.put(
      `${API_URL}/users/change-password`,
      passwordData,
      {
        headers: {
          Authorization: `Bearer ${getToken(token)}`,
        },
      }
    );
    return res.data;
  } catch (err) {
    throw err.response?.data?.message || err.message;
  }
};