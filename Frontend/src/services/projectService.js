import axios from "axios";

const API_URL = "http://localhost:5000/api/projects";

/* ========= TOKEN RESOLVER (UPDATED) ========= */
// This ensures we get the token even if the app just refreshed
const getToken = (passedToken) => {
  if (passedToken) return passedToken;
  
  // Look for the user object in localStorage (common in AuthContext setups)
  const savedUser = localStorage.getItem("user");
  if (savedUser) {
    try {
      const parsedUser = JSON.parse(savedUser);
      return parsedUser.token;
    } catch (e) {
      return null;
    }
  }
  return localStorage.getItem("token"); // Fallback
};

/* ========= HELPER TO HANDLE ERRORS ========= */
const handleError = (err, context = "") => {
  if (err.response) {
    const status = err.response.status;
    const message = err.response.data?.message;

    if (status === 400) return message || "Bad request";
    if (status === 401) return "Session expired. Please login again.";
    if (status === 403) return "You do not have permission for this action.";
    if (status === 404) return "Resource not found";
    if (status === 500) return "Internal Server Error (Backend crashed)";
    return message || "Request failed";
  }

  console.error(`Error in ${context}:`, err);
  return err.message || "Network error - is the server running?";
};

/* ========= AXIOS CONFIG WITH TOKEN ========= */
const axiosConfig = (token) => {
  const finalToken = getToken(token);
  if (!finalToken) {
    console.warn("No token found for request!");
  }
  return {
    headers: {
      Authorization: `Bearer ${finalToken}`,
    },
  };
};

/* ========= GET ALL PROJECTS ========= */
export const getProjects = async (token) => {
  try {
    const res = await axios.get(API_URL, axiosConfig(token));
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    throw new Error(handleError(err, "getProjects"));
  }
};

/* ========= GET SINGLE PROJECT ========= */
export const getProject = async (projectId, token) => {
  if (!projectId) throw new Error("Project ID is required");
  try {
    const res = await axios.get(
      `${API_URL}/${projectId}`,
      axiosConfig(token)
    );
    return res.data;
  } catch (err) {
    throw new Error(handleError(err, "getProject"));
  }
};

/* ========= CREATE PROJECT ========= */
export const createProject = async (projectData, token) => {
  if (!projectData.name) throw new Error("Project name is required");
  
  try {
    const res = await axios.post(
      API_URL,
      projectData,
      axiosConfig(token)
    );
    return res.data;
  } catch (err) {
    throw new Error(handleError(err, "createProject"));
  }
};

/* ========= UPDATE PROJECT ========= */
export const updateProject = async (id, projectData, token) => {
  if (!id) throw new Error("Project ID is required");
  
  try {
    const res = await axios.put(
      `${API_URL}/${id}`,
      projectData,
      axiosConfig(token)
    );
    return res.data;
  } catch (err) {
    throw new Error(handleError(err, "updateProject"));
  }
};

/* ========= DELETE PROJECT ========= */
export const deleteProject = async (id, token) => {
  if (!id) throw new Error("Project ID is required");
  try {
    const res = await axios.delete(
      `${API_URL}/${id}`,
      axiosConfig(token)
    );
    return res.data;
  } catch (err) {
    throw new Error(handleError(err, "deleteProject"));
  }
};

/* ========= ADD TEAM MEMBER ========= */
export const addTeamMember = async (projectId, email, token) => {
  if (!projectId || !email) {
    throw new Error("Project ID and email are required");
  }
  try {
    const res = await axios.post(
      `${API_URL}/${projectId}/members`,
      { email },
      axiosConfig(token)
    );
    return res.data;
  } catch (err) {
    throw new Error(handleError(err, "addTeamMember"));
  }
};

/* ========= REMOVE TEAM MEMBER ========= */
export const removeTeamMember = async (projectId, userId, token) => {
  if (!projectId || !userId) {
    throw new Error("Project ID and User ID are required");
  }
  try {
    const res = await axios.delete(
      `${API_URL}/${projectId}/members/${userId}`,
      axiosConfig(token)
    );
    return res.data;
  } catch (err) {
    throw new Error(handleError(err, "removeTeamMember"));
  }
};