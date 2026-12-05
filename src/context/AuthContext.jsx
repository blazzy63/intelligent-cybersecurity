import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  api,
  getToken,
  saveToken,
  removeToken
} from "../services/api";

const AuthContext = createContext(null);

const USER_KEY = "cyberguard_user";

function getCachedUser() {
  try {
    const cachedUser = sessionStorage.getItem(USER_KEY);
    return cachedUser ? JSON.parse(cachedUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCachedUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      const token = getToken();

      if (!token) {
        setUser(null);
        sessionStorage.removeItem(USER_KEY);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.user);

        sessionStorage.setItem(
          USER_KEY,
          JSON.stringify(response.user)
        );

      } catch (error) {
        if (error.status === 401 || error.status === 403) {
          removeToken();
          sessionStorage.removeItem(USER_KEY);
          setUser(null);
        } else {
          console.error(
            "Authentication verification failed:",
            error
          );

          // Keep the cached user during temporary server failures.
          setUser(getCachedUser());
        }

      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    saveToken(response.token);

    sessionStorage.setItem(
      USER_KEY,
      JSON.stringify(response.user)
    );

    setUser(response.user);

    return response;
  };

  const register = async (full_name, email, password) => {
    return await api.post("/auth/register", {
      full_name,
      email,
      password
    });
  };

  const logout = () => {
    removeToken();
    sessionStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}