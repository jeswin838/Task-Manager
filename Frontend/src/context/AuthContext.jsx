import { createContext, useState, useEffect, useCallback } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.error("Failed to parse user from localStorage:", error);
      return null;
    }
  });

  // 🔹 Login function
  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  // 🔹 Update User function (Helper for Settings/Profile updates)
  const updateUser = (updatedFields) => {
    setUser((prevUser) => {
      const newUser = { ...prevUser, ...updatedFields };
      localStorage.setItem("user", JSON.stringify(newUser));
      return newUser;
    });
  };

  // 🔹 Logout function
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("user");
  }, []);

  // 🔹 Sync state across tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "user") {
        if (!e.newValue) {
          setUser(null);
        } else {
          setUser(JSON.parse(e.newValue));
        }
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        setUser, // 👈 Added this to fix your "is not a function" error
        updateUser, // 👈 Added this for cleaner updates
        token: user?.token || null,
        role: user?.role || "User",
        isAuthenticated: !!user,
        login, 
        logout 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;