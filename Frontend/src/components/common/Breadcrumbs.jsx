// src/components/common/Breadcrumbs.jsx
import React from "react";
import { Link } from "react-router-dom";

const Breadcrumbs = ({ paths = [] }) => {
  return (
    <nav className="text-sm text-gray-600 my-2">
      {paths.map((path, index) => (
        <span key={index}>
          {path.link ? (
            <Link to={path.link} className="hover:underline">
              {path.name}
            </Link>
          ) : (
            <span>{path.name}</span>
          )}
          {index < paths.length - 1 && " / "}
        </span>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
