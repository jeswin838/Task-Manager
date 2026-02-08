import ProjectSelector from "../common/ProjectSelector";

const Navbar = ({ projects, selectedProject, onProjectChange }) => {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white border-b">
      <h1 className="text-lg font-semibold">Dashboard</h1>

      <div className="flex items-center gap-3">
        <ProjectSelector
          projects={projects}
          value={selectedProject}
          onChange={onProjectChange}
        />

        <div className="w-8 h-8 rounded-full bg-gray-300" />
      </div>
    </header>
  );
};

export default Navbar;
