const LoadingDots = () => {
  return (
    <div className="flex items-center gap-3 animate-fade-in">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-muted">
        <div className="w-4 h-4 rounded-full bg-muted-foreground/30" />
      </div>

      {/* Loading Bubble */}
      <div className="chat-bubble-ai">
        <div className="flex gap-1.5 py-1">
          <span 
            className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-pulse-dot" 
            style={{ animationDelay: "0ms" }} 
          />
          <span 
            className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-pulse-dot" 
            style={{ animationDelay: "200ms" }} 
          />
          <span 
            className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-pulse-dot" 
            style={{ animationDelay: "400ms" }} 
          />
        </div>
      </div>
    </div>
  );
};

export default LoadingDots;
