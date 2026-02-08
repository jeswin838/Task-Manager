
const ProjectSelector = ({ projects = [], value, onChange }) => {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="">Select Project</option>
      {projects.map((project) => (
        <option key={project._id || project.id} value={project._id || project.id}>
          {project.name || project.title}
        </option>
      ))}
    </select>
  );
};

export default ProjectSelector;
