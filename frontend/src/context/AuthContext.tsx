import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { 
  AuthUser, 
  googleAuth, 
  getCurrentUser, 
  getToken, 
  setToken, 
  removeToken 
} from "@/lib/api";

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signInWithGoogle: (googleToken: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = async () => {
      const token = getToken();
      if (token) {
        try {
          const userData = await getCurrentUser();
          setUser(userData);
        } catch {
          removeToken();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const signInWithGoogle = async (googleToken: string) => {
    try {
      const response = await googleAuth(googleToken);
      setToken(response.access_token);
      setUser(response.user);
    } catch (error) {
      console.error("Error signing in:", error);
      throw error;
    }
  };

  const logout = () => {
    removeToken();
    setUser(null);
  };

  const value = {
    user,
    loading,
    signInWithGoogle,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
