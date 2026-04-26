import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Send, MessageCircle, AlertCircle, FileText, X, Sparkles, BookOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import ChatBubble from "@/components/ChatBubble";
import LoadingDots from "@/components/LoadingDots";
import { askQuestion, getChatMessages, saveChatMessage } from "@/lib/api";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  usedClauses?: string[];
  timestamp: Date;
}

interface LocationState {
  documentId: number;
  docId: string;
  fileName: string;
  summary: string;
  details: Record<string, unknown>;
}

const Chat = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState | null;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!state) {
      navigate("/upload");
      return;
    }

    // Load chat history for this document
    const loadChatHistory = async () => {
      try {
        const history = await getChatMessages(state.documentId);
        const loadedMessages: Message[] = history.map((msg) => ({
          id: `msg-${msg.id}`,
          content: msg.content,
          isUser: msg.is_user,
          usedClauses: msg.used_clauses || undefined,
          timestamp: new Date(msg.created_at),
        }));
        setMessages(loadedMessages);
      } catch (err) {
        console.error("Failed to load chat history:", err);
      } finally {
        setLoadingHistory(false);
      }
    };

    loadChatHistory();
  }, [state, navigate]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!state) return;

    const trimmedInput = input.trim();
    if (!trimmedInput || isLoading) return;

    setError(null);

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      content: trimmedInput,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Save user message to backend
      await saveChatMessage({
        document_id: state.documentId,
        content: trimmedInput,
        is_user: true,
      });

      // Get AI response (filter by document)
      const data = await askQuestion(trimmedInput, state.docId);

      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        content: data.answer,
        isUser: false,
        usedClauses: data.used_clauses,
        timestamp: new Date(),
      };

      // Save AI response to backend
      await saveChatMessage({
        document_id: state.documentId,
        content: data.answer,
        is_user: false,
        used_clauses: data.used_clauses,
      });

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get response");
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Helper to render detail values - arrays as lists, dates as-is
  const renderDetailValue = (value: unknown): React.ReactNode => {
    if (value === null || value === undefined) {
      return <span className="text-slate-500 italic">N/A</span>;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return <span className="text-slate-500 italic">None</span>;
      }
      return (
        <ul className="list-disc list-inside space-y-1">
          {value.map((item, idx) => (
            <li key={idx}>{String(item)}</li>
          ))}
        </ul>
      );
    }

    if (typeof value === "object") {
      return (
        <ul className="list-disc list-inside space-y-1">
          {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
            <li key={k}>
              <span className="text-slate-400">{k.replace(/_/g, " ")}:</span> {String(v)}
            </li>
          ))}
        </ul>
      );
    }

    return String(value);
  };

  if (!state) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex flex-col">
      <Navbar />

      {/* Document Info Bar */}
      <div className="border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-xl border border-emerald-500/20">
              <FileText className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200 truncate max-w-[200px] sm:max-w-[400px]">
                {state.fileName}
              </p>
              <p className="text-xs text-slate-500">Document loaded • Ready to chat</p>
            </div>
          </div>
          <button
            onClick={() => setShowSummaryModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl font-medium text-sm transition-all duration-200 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
          >
            <BookOpen className="w-4 h-4" />
            <span>View Summary</span>
          </button>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          {loadingHistory ? (
            <div className="h-full flex items-center justify-center">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-purple-600 rounded-3xl blur-2xl opacity-30 animate-pulse" />
                <div className="relative p-5 bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl border border-slate-700/50">
                  <Sparkles className="w-12 h-12 text-violet-400" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-slate-100 mt-6 mb-3">
                Ask About Your Document
              </h2>
              <p className="text-slate-400 max-w-md mb-8">
                I've analyzed your document. Ask me anything about it and I'll provide
                answers with references to specific clauses.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {[
                  "What are the key terms?",
                  "Who are the parties involved?",
                  "What are my obligations?",
                  "Are there any penalties?",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/50 hover:border-slate-600 rounded-xl text-sm text-slate-300 hover:text-slate-100 transition-all duration-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((message) => (
                <ChatBubble
                  key={message.id}
                  message={message.content}
                  isUser={message.isUser}
                  usedClauses={message.usedClauses}
                  timestamp={message.timestamp}
                />
              ))}

              {isLoading && <LoadingDots />}

              {error && (
                <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-red-400">Error</p>
                    <p className="text-sm text-red-400/80">{error}</p>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-slate-800/50 bg-slate-900/50 backdrop-blur-xl p-4">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <div className="relative flex items-end gap-3 bg-slate-800/50 border border-slate-700/50 rounded-2xl p-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question about your document..."
                disabled={isLoading}
                rows={1}
                className="flex-1 resize-none bg-transparent px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-none min-h-[44px] max-h-[200px]"
                style={{
                  height: "auto",
                  overflow: input.split("\n").length > 3 ? "auto" : "hidden",
                }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = Math.min(target.scrollHeight, 200) + "px";
                }}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex-shrink-0 p-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-violet-500/25"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 text-center mt-2">
              Press Enter to send, Shift+Enter for new line
            </p>
          </form>
        </div>
      </div>

      {/* Summary Modal */}
      {showSummaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowSummaryModal(false)}
          />

          {/* Modal */}
          <div className="relative w-full max-w-4xl max-h-[85vh] bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden animate-fade-in">
            {/* Header - Fixed */}
            <div className="sticky top-0 z-10 bg-slate-900 border-b border-slate-800/50 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="p-2 bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-xl border border-violet-500/20 flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-violet-400" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold text-slate-100">Document Summary</h2>
                  <p className="text-sm text-slate-500 truncate">{state.fileName}</p>
                </div>
              </div>
              <button
                onClick={() => setShowSummaryModal(false)}
                className="p-2.5 hover:bg-slate-800 bg-slate-800/50 rounded-xl transition-colors flex-shrink-0 ml-4"
              >
                <X className="w-5 h-5 text-slate-300" />
              </button>
            </div>

            {/* Content - Scrollable */}
            <div className="p-6 overflow-y-auto max-h-[calc(85vh-76px)]">
              {/* Summary Section */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">
                  AI Summary
                </h3>
                <div className="p-5 bg-slate-800/50 border border-slate-700/30 rounded-2xl">
                  <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {state.summary || "No summary available."}
                  </p>
                </div>
              </div>

              {/* Details Section */}
              {state.details && Object.keys(state.details).length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">
                    Extracted Details
                  </h3>
                  <div className="p-5 bg-slate-800/50 border border-slate-700/30 rounded-2xl">
                    <ul className="space-y-4">
                      {Object.entries(state.details).map(([key, value]) => (
                        <li key={key} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
                          <span className="text-sm font-medium text-violet-400 capitalize flex-shrink-0 sm:w-40">
                            {key.replace(/_/g, " ")}:
                          </span>
                          <span className="text-slate-300 text-sm">
                            {renderDetailValue(value)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
