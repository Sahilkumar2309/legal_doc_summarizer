import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="flex gap-1">
          <span className="w-3 h-3 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-3 h-3 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-3 h-3 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

