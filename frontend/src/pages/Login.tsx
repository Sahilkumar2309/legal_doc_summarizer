import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Scale, Sparkles, Shield, FileText, MessageSquare, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useGoogleLogin } from "@react-oauth/google";

const Login = () => {
  const { user, loading, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && !loading) {
      navigate("/upload");
    }
  }, [user, loading, navigate]);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsSigningIn(true);
      setError(null);
      try {
        await signInWithGoogle(tokenResponse.access_token);
        navigate("/upload");
      } catch (err) {
        setError("Failed to sign in. Please try again.");
        console.error("Login failed:", err);
      } finally {
        setIsSigningIn(false);
      }
    },
    onError: (error) => {
      setError("Google sign-in was cancelled or failed.");
      console.error("Google login error:", error);
    },
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-3 h-3 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-3 h-3 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
          <p className="text-slate-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 xl:p-16 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-20 left-20 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-violet-600/10 to-purple-600/10 rounded-full blur-3xl" />
        
        {/* Back to Home */}
        <div className="relative z-10">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-violet-600 to-purple-600 rounded-2xl shadow-xl shadow-violet-500/25">
              <Scale className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">LegalAssist</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="relative z-10 space-y-10">
          <div>
            <h1 className="text-4xl xl:text-5xl font-bold text-white mb-6 leading-tight">
              AI-Powered Legal
              <br />
              <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                Document Analysis
              </span>
            </h1>
            <p className="text-slate-400 text-lg max-w-md leading-relaxed">
              Upload your legal documents and get instant AI-powered summaries,
              key insights, and interactive Q&A capabilities.
            </p>
          </div>

          {/* Features */}
          <div className="space-y-5">
            {[
              { icon: FileText, text: "Smart document summarization", desc: "Get key points in seconds" },
              { icon: MessageSquare, text: "Chat with your documents", desc: "Ask questions naturally" },
              { icon: Shield, text: "Secure & private processing", desc: "Your data stays protected" },
            ].map(({ icon: Icon, text, desc }) => (
              <div key={text} className="flex items-start gap-4">
                <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/50">
                  <Icon className="w-5 h-5 text-violet-400" />
                </div>
                <div>
                  <p className="text-white font-medium">{text}</p>
                  <p className="text-slate-500 text-sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-slate-500 text-sm">
          © 2024 LegalAssist. All rights reserved.
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Header */}
          <div className="lg:hidden mb-10">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-violet-600 to-purple-600 rounded-2xl shadow-xl shadow-violet-500/25">
                <Scale className="w-7 h-7 text-white" />
              </div>
              <span className="text-xl font-bold text-white">LegalAssist</span>
            </div>
          </div>

          {/* Login Card */}
          <div className="bg-slate-900/60 border border-slate-800/60 rounded-3xl p-8 sm:p-10 backdrop-blur-xl shadow-2xl">
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                <span>Welcome</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Sign in to continue</h2>
              <p className="text-slate-400">
                Access your documents and start analyzing
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                <p className="text-red-400 text-sm text-center">{error}</p>
              </div>
            )}

            {/* Google Sign In Button */}
            <button
              onClick={() => googleLogin()}
              disabled={isSigningIn}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white hover:bg-gray-50 text-gray-800 font-semibold rounded-2xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSigningIn ? (
                <>
                  <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="mt-8 text-center">
              <p className="text-slate-500 text-sm leading-relaxed">
                By signing in, you agree to our{" "}
                <a href="#" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">
                  Terms of Service
                </a>{" "}
                and{" "}
                <a href="#" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">
                  Privacy Policy
                </a>
              </p>
            </div>
          </div>

          {/* Help Text */}
          <p className="text-center text-slate-500 text-sm mt-8">
            Having trouble?{" "}
            <a href="#" className="text-violet-400 hover:text-violet-300 underline underline-offset-2">
              Contact Support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
