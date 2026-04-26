import { useState } from "react";
import { User, Bot, ChevronDown, ChevronUp, FileText } from "lucide-react";

interface ChatBubbleProps {
  message: string;
  isUser: boolean;
  usedClauses?: string[];
  timestamp?: Date;
}

const ChatBubble = ({ message, isUser, usedClauses, timestamp }: ChatBubbleProps) => {
  const [clausesExpanded, setClausesExpanded] = useState(false);

  return (
    <div className={`flex gap-3 animate-fade-in ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      {/* Avatar */}
      <div className={`
        flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center
        ${isUser 
          ? "bg-gradient-to-br from-violet-600 to-purple-600 shadow-lg shadow-violet-500/25" 
          : "bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600/50"}
      `}>
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-emerald-400" />
        )}
      </div>

      {/* Message Content */}
      <div className={`flex flex-col ${isUser ? "items-end" : "items-start"} max-w-[80%]`}>
        <div className={`
          px-4 py-3 rounded-2xl
          ${isUser 
            ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-tr-sm" 
            : "bg-slate-800/80 border border-slate-700/50 text-slate-200 rounded-tl-sm"}
        `}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message}</p>
        </div>

        {/* Timestamp */}
        {timestamp && (
          <span className="text-xs text-slate-500 mt-1.5 px-1">
            {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}

        {/* Used Clauses (only for AI messages) */}
        {!isUser && usedClauses && usedClauses.length > 0 && (
          <div className="mt-2 w-full">
            <button
              onClick={() => setClausesExpanded(!clausesExpanded)}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors"
            >
              <FileText className="w-3 h-3" />
              <span>Referenced Clauses ({usedClauses.length})</span>
              {clausesExpanded ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>

            {clausesExpanded && (
              <div className="mt-2 p-4 bg-slate-800/50 rounded-xl border border-slate-700/30 animate-fade-in">
                <ul className="space-y-3">
                  {usedClauses.map((clause, index) => (
                    <li key={index} className="text-xs text-slate-400 flex gap-2">
                      <span className="text-violet-400 font-semibold flex-shrink-0 bg-violet-500/10 px-1.5 py-0.5 rounded">
                        {index + 1}
                      </span>
                      <span className="leading-relaxed">{clause}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;
