import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Breadcrumbs from "../common/Breadcrumbs";

const PageLayout = ({
  children,
  breadcrumbs = [],
  projects = [],
  selectedProject = null,
  onProjectChange = () => {},
}) => {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar: 
        Now handles its own 'sticky' positioning and width internally.
        On mobile, we usually hide it or use a drawer (added 'hidden md:flex').
      */}
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar:
          Sticky top to stay visible while scrolling children.
          'z-30' ensures it stays above page content but below sidebar dropdowns if needed.
        */}
        <header className="sticky top-0 z-30">
          <Navbar
            projects={projects}
            selectedProject={selectedProject}
            onProjectChange={onProjectChange}
          />
        </header>

        {/* Main Content Area:
          Adding max-width to keep content readable on ultra-wide monitors.
          Using 'flex-1' to push the footer (if you add one) to the bottom.
        */}
        <main className="flex-1 p-4 md:p-8 w-full max-w-7xl mx-auto transition-all duration-300">
          {/* Breadcrumbs: Updated prop name to 'paths' to match our new Breadcrumbs component */}
          {breadcrumbs.length > 0 && (
            <div className="mb-6">
              <Breadcrumbs paths={breadcrumbs} />
            </div>
          )}

          {/* Actual Page Content */}
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default PageLayout;