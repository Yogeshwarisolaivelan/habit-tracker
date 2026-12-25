import { createContext, useContext } from "react";
import { useSelector } from "react-redux";

const UserContext = createContext(null);

export function UserProvider({ children }) {

  // Get authentication information from Redux
  const { currentUser, isLoggedIn } = useSelector(
    state => state.auth
  );

  // Share user information with child components
  return (
    <UserContext.Provider
      value={{
        currentUser,
        isLoggedIn
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

// Custom hook
export function useUser() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error(
      "useUser must be used inside UserProvider"
    );
  }

  return context;
}

export default UserContext;