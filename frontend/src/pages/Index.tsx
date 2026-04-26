import { Link } from "react-router-dom";
import { FileText, MessageCircle, Scale, ArrowRight, Shield, Zap, Sparkles, CheckCircle, ChevronRight } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-violet-600 to-purple-600 rounded-xl shadow-lg shadow-violet-500/25">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">LegalAssist</span>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link 
                to="/login" 
                className="px-5 py-2.5 text-slate-300 hover:text-white font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/login" 
                className="px-6 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-medium rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32">
        {/* Background Effects */}
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-violet-600/10 to-purple-600/10 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered Legal Document Analysis</span>
            </div>
            
            {/* Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-8 leading-[1.1] tracking-tight">
              <span className="text-white">Understand Legal</span>
              <br />
              <span className="text-white">Documents </span>
              <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                in Seconds
              </span>
            </h1>
            
            {/* Subheadline */}
            <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
              Upload any legal document and get instant AI-powered summaries, 
              key details extraction, and ask questions in plain English.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link 
                to="/login" 
                className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold rounded-2xl transition-all duration-200 shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-[1.02]"
              >
                <FileText className="w-5 h-5" />
                Start Analyzing Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link 
                to="#features" 
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 text-white font-semibold rounded-2xl transition-all duration-200"
              >
                <MessageCircle className="w-5 h-5" />
                See How It Works
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <span>Secure & Private</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <span>Instant Results</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Everything You Need to Understand Legal Documents
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Powerful AI features designed to save you time and help you understand complex legal language.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                icon: Zap,
                title: "Instant Analysis",
                description: "Get comprehensive summaries and key details extracted in seconds, not hours. Our AI processes documents faster than ever.",
                gradient: "from-amber-500 to-orange-500",
              },
              {
                icon: MessageCircle,
                title: "Natural Q&A",
                description: "Ask questions in plain English and get clear, referenced answers from your documents with specific clause citations.",
                gradient: "from-violet-500 to-purple-500",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                description: "Your documents are processed securely with enterprise-grade encryption. Your data stays private and protected.",
                gradient: "from-emerald-500 to-teal-500",
              },
            ].map(({ icon: Icon, title, description, gradient }) => (
              <div 
                key={title}
                className="group relative p-8 bg-slate-900/50 border border-slate-800/50 rounded-3xl hover:border-slate-700/50 transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/5"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
                <p className="text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative py-24 lg:py-32 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Three simple steps to understand any legal document
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                step: "01",
                title: "Upload Document",
                description: "Upload your PDF, image, or text document. We support all common legal document formats.",
              },
              {
                step: "02",
                title: "AI Analysis",
                description: "Our AI processes the document, extracts key information, and generates a comprehensive summary.",
              },
              {
                step: "03",
                title: "Chat & Understand",
                description: "Review the summary and ask follow-up questions. Get instant answers with clause references.",
              },
            ].map(({ step, title, description }, index) => (
              <div key={step} className="relative">
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 left-full w-full">
                    <ChevronRight className="w-8 h-8 text-slate-700 -ml-4" />
                  </div>
                )}
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-violet-600/20 to-purple-600/20 border border-violet-500/20 rounded-3xl mb-6">
                    <span className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                      {step}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
                  <p className="text-slate-400 leading-relaxed">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 lg:py-32">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <div className="relative p-12 lg:p-16 bg-gradient-to-br from-violet-600/10 to-purple-600/10 border border-violet-500/20 rounded-[2.5rem] overflow-hidden">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-violet-600/20 to-purple-600/20 blur-3xl" />
            
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Understand Your Legal Documents?
              </h2>
              <p className="text-lg text-slate-400 mb-8 max-w-xl mx-auto">
                Join thousands of users who save hours analyzing legal documents with AI.
              </p>
              <Link 
                to="/login" 
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold rounded-2xl transition-all duration-200 shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 py-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-violet-600 to-purple-600 rounded-xl">
                <Scale className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-semibold text-white">LegalAssist</span>
            </div>
            <p className="text-sm text-slate-500">
              © 2024 LegalAssist. Powered by AI. Not a substitute for legal advice.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
