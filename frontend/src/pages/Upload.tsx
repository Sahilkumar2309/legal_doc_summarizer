import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Sparkles, Shield, Zap, Clock, MessageSquare } from "lucide-react";
import Navbar from "@/components/Navbar";
import FileUpload from "@/components/FileUpload";
import { uploadDocument, saveDocument, getUserDocuments, DocumentData } from "@/lib/api";

const Upload = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recentDocs, setRecentDocs] = useState<DocumentData[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    // Load user's recent documents
    const loadHistory = async () => {
      try {
        const docs = await getUserDocuments();
        setRecentDocs(docs.slice(0, 5));
      } catch (err) {
        console.error("Failed to load history:", err);
      } finally {
        setLoadingHistory(false);
      }
    };
    loadHistory();
  }, []);

  const handleFileUpload = async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      console.log("Starting upload for file:", file.name);
      const data = await uploadDocument(file);
      
      console.log("Upload successful, response:", data);
      
      // Save document to user's history
      const savedDoc = await saveDocument({
        filename: file.name,
        doc_id: data.doc_id,
        summary: data.summary,
        details: data.details as Record<string, unknown>,
        chunks_created: data.chunks_created,
      });
      
      console.log("Document saved successfully:", savedDoc);
      
      // Navigate to chat page with document data
      navigate("/chat", {
        state: {
          documentId: savedDoc.id,
          docId: data.doc_id,
          fileName: file.name,
          summary: data.summary,
          details: data.details,
        },
      });
    } catch (err) {
      console.error("Upload handler error:", err);
      const errorMessage = err instanceof Error ? err.message : "An error occurred while processing your document";
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  const openDocument = (doc: DocumentData) => {
    navigate("/chat", {
      state: {
        documentId: doc.id,
        docId: doc.doc_id,
        fileName: doc.filename,
        summary: doc.summary,
        details: doc.details,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Upload Section */}
          <div className="lg:col-span-2">
            {/* Hero Section */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20 rounded-full text-violet-400 text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                <span>AI-Powered Legal Analysis</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl font-bold mb-4">
                <span className="bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300 bg-clip-text text-transparent">
                  Upload Your Legal Document
                </span>
              </h1>
              
              <p className="text-slate-400 text-lg max-w-xl mx-auto">
                Get instant AI-powered summaries and chat with your documents.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { icon: Zap, label: "Instant Analysis" },
                { icon: Shield, label: "Secure & Private" },
                { icon: FileText, label: "Smart Extraction" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2 p-3 bg-slate-800/30 border border-slate-700/30 rounded-xl"
                >
                  <Icon className="w-5 h-5 text-violet-400" />
                  <p className="text-xs font-medium text-slate-300 text-center">{label}</p>
                </div>
              ))}
            </div>

            {/* Upload Component */}
            <div className="bg-slate-800/20 border border-slate-700/30 rounded-3xl p-6">
              <FileUpload onFileSelect={handleFileUpload} isLoading={isLoading} />
            </div>

            {/* Error State */}
            {error && (
              <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 animate-fade-in">
                <div className="p-1 bg-red-500/20 rounded-lg">
                  <FileText className="w-4 h-4 text-red-400" />
                </div>
                <div>
                  <p className="font-medium text-red-400">Upload Failed</p>
                  <p className="text-sm text-red-400/80 mt-1">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Recent Documents Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-slate-900/50 border border-slate-800/50 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-violet-400" />
                <h2 className="text-lg font-semibold text-slate-100">Recent Documents</h2>
              </div>

              {loadingHistory ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-slate-800/50 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : recentDocs.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">No documents yet</p>
                  <p className="text-slate-600 text-xs mt-1">Upload your first document to get started</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentDocs.map((doc) => (
                    <button
                      key={doc.id}
                      onClick={() => openDocument(doc)}
                      className="w-full text-left p-3 bg-slate-800/30 hover:bg-slate-800/50 border border-slate-700/30 hover:border-slate-600/50 rounded-xl transition-all duration-200 group"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-slate-700/50 rounded-lg group-hover:bg-violet-500/20 transition-colors">
                          <FileText className="w-4 h-4 text-slate-400 group-hover:text-violet-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-200 truncate">
                            {doc.filename}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {new Date(doc.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <MessageSquare className="w-4 h-4 text-slate-600 group-hover:text-violet-400 flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Upload;
