import { useState, useEffect, useContext } from "react";
import axios from "axios";
import AuthContext from "../context/AuthContext.jsx";

export default function Projects() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");

  useEffect(() => {
    const fetchProjects = async () => {
      const res = await axios.get("http://localhost:5000/api/projects", {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setProjects(res.data);
    };
    fetchProjects();
  }, [user.token]);

const handleCreate = async () => {
  if (!title) return alert("Project title is required");

  const payload = {
    name: title,      // ✅ backend requires 'name'
    owner: user._id,  // ✅ include owner
  };

  try {
    const res = await axios.post(
      "http://localhost:5000/api/projects",
      payload,
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "application/json", // make sure this is set
        },
      }
    );

    // Add to state and map name -> title for frontend
    setProjects([...projects, { ...res.data, title: res.data.name }]);
    setTitle(""); // reset input
  } catch (err) {
    console.error("Create project error:", err.response?.data || err.message);
  }
};

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Projects</h2>
      <div className="mb-4 flex gap-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New Project" className="border p-2 rounded" />
        <button onClick={handleCreate} className="bg-blue-500 text-white p-2 rounded">Add</button>
      </div>
      <ul>
        {projects.map((proj) => (
          <li key={proj._id} className="border p-2 mb-2 rounded">
            {proj.title} (Created by {proj.createdBy})
          </li>
        ))}
      </ul>
    </div>
  );
}
