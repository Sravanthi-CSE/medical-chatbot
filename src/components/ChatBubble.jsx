import { memo, useMemo } from "react";

function ChatBubble({ message, isBot }) {
  // Memoize the formatted message to avoid recalculating on every render
  const formattedMessage = useMemo(() => {
    // Parse markdown-like formatting in bot messages
    const formatBotMessage = (text) => {
      const lines = text.split("\n");
      return lines.map((line, i) => {
        // Bold text
        if (line.includes("**")) {
          const parts = line.split(/\*\*(.*?)\*\*/);
          return (
            <div key={i} className="my-1">
              {parts.map((part, j) =>
                j % 2 === 1 ? (
                  <span key={j} className="font-bold text-cyan-600 dark:text-cyan-400">
                    {part}
                  </span>
                ) : (
                  <span key={j}>{part}</span>
                )
              )}
            </div>
          );
        }
        if (line.startsWith("- ")) {
          return (
            <div key={i} className="ml-4 my-1">
              • {line.substring(2)}
            </div>
          );
        }
        if (line.match(/^\d+\./)) {
          return (
            <div key={i} className="ml-4 my-1">
              {line}
            </div>
          );
        }
        return (
          <div key={i} className={line === "" ? "mb-2" : "my-1"}>
            {line}
          </div>
        );
      });
    };

    return isBot ? formatBotMessage(message) : message;
  }, [message, isBot]);

  if (isBot) {
    return (
      <div className="flex justify-start mb-4 animate-fadeIn">
        <div className="flex items-start space-x-2 md:space-x-3 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-2xl">
          {/* Bot avatar */}
          <div className="w-8 md:w-10 h-8 md:h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-md hover:shadow-lg transition-shadow">
            <span className="text-white font-bold text-sm md:text-lg">🤖</span>
          </div>

          {/* Bot message bubble */}
          <div className="bg-white dark:bg-[#0f1b2a] border-0 dark:border dark:border-[#213047] rounded-lg p-3 md:p-4 shadow-sm dark:shadow-md hover:shadow-md dark:hover:shadow-lg transition-shadow">
            <div className="text-gray-800 dark:text-gray-100 text-xs md:text-sm leading-relaxed">
              {formattedMessage}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // User message
  return (
    <div className="flex justify-end mb-4 animate-fadeIn">
      <div className="flex items-end space-x-2 md:space-x-3 max-w-xs sm:max-w-sm md:max-w-md lg:max-w-2xl">
        {/* User message bubble */}
        <div className="bg-gradient-to-br from-cyan-600 to-blue-700 dark:from-cyan-700 dark:to-blue-800 rounded-lg p-3 md:p-4 shadow-md dark:shadow-lg hover:shadow-lg dark:hover:shadow-xl transition-shadow">
          <div className="text-white text-xs md:text-sm leading-relaxed break-words">
            {formattedMessage}
          </div>
        </div>

        {/* User avatar */}
        <div className="w-8 md:w-10 h-8 md:h-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center flex-shrink-0 shadow-md hover:shadow-lg transition-shadow">
          <span className="text-white font-bold text-sm md:text-lg">👤</span>
        </div>
      </div>
    </div>
  );
}

// Memoize the component to prevent unnecessary re-renders when parent changes
export default memo(ChatBubble, (prevProps, nextProps) => {
  // Return true if props are the same (component should NOT re-render)
  return (
    prevProps.message === nextProps.message &&
    prevProps.isBot === nextProps.isBot
  );
});
