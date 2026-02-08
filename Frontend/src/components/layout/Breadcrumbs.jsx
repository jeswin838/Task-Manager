import { Link } from "react-router-dom";
import { FiChevronRight, FiHome } from "react-icons/fi";

const Breadcrumbs = ({ paths }) => {
  if (!paths || paths.length === 0) return null;

  return (
    <nav className="flex mb-4" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2">
        {paths.map((path, index) => {
          const isLast = index === paths.length - 1;

          return (
            <li key={index} className="flex items-center">
              {/* Separator Icon - Don't show before the first item */}
              {index !== 0 && (
                <FiChevronRight className="flex-shrink-0 mx-2 text-gray-400 text-xs" />
              )}

              <div className="flex items-center">
                {path.link && !isLast ? (
                  <Link
                    to={path.link}
                    className="flex items-center text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors"
                  >
                    {/* Optional: Show Home icon for the first item if it's "Home" */}
                    {index === 0 && path.name.toLowerCase() === "home" && (
                      <FiHome className="mr-1.5 text-xs" />
                    )}
                    {path.name}
                  </Link>
                ) : (
                  <span className="text-sm font-bold text-slate-900 tracking-tight">
                    {path.name}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;