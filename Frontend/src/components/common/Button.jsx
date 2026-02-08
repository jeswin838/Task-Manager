const Button = ({ children, onClick, variant }) => {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded ${
        variant === "secondary"
          ? "bg-gray-300 text-gray-800 hover:bg-gray-400"
          : "bg-blue-500 text-white hover:bg-blue-600"
      } transition`}
    >
      {children}
    </button>
  );
};

export default Button;
