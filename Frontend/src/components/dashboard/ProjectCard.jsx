export default function ProjectCard({ project, onOpen, onEdit, onDelete }) {
  return (
    <div
      onClick={() => onOpen(project._id)}
      className="bg-white border border-gray-200 rounded shadow-sm hover:shadow-md transition p-4 cursor-pointer relative flex flex-col justify-between"
    >
      {/* Card Content */}
      <div>
        <h3 className="font-semibold text-gray-900 text-lg">{project.title}</h3>
        <p className="text-gray-500 text-sm mt-1 line-clamp-3">
          {project.description || "No description provided."}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 mt-4 absolute top-2 right-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(project);
          }}
          className="text-gray-600 hover:text-gray-900 border border-gray-300 px-2 py-1 rounded text-sm transition"
          title="Edit Project"
        >
          ✏️
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(project._id);
          }}
          className="text-gray-600 hover:text-gray-900 border border-gray-300 px-2 py-1 rounded text-sm transition"
          title="Delete Project"
        >
          🗑️
        </button>
      </div>

      {/* Optional footer with team count */}
      <div className="mt-4 text-xs text-gray-400">
        Team Members: {project.teamMembers?.length || 0}
      </div>
    </div>
  );
}
