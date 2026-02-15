export default function TypingIndicator() {
  return (
    <div className="flex justify-start mb-4">
      <div className="flex items-start space-x-3">
        {/* Bot avatar with gradient */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-md">
          <span className="text-white font-bold text-lg">🤖</span>
        </div>

        {/* Typing indicator with dark mode support */}
        <div className="bg-white dark:bg-[#0f1b2a] border-2 border-blue-100 dark:border-[#213047] rounded-lg p-4 shadow-md dark:shadow-lg">
          <div className="flex space-x-2">
            {/* Bounce dots */}
            <div
              className="w-2 h-2 bg-gray-400 dark:bg-cyan-500 rounded-full animate-bounce"
              style={{ animationDelay: "0s" }}
            ></div>
            <div
              className="w-2 h-2 bg-gray-400 dark:bg-cyan-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.2s" }}
            ></div>
            <div
              className="w-2 h-2 bg-gray-400 dark:bg-cyan-500 rounded-full animate-bounce"
              style={{ animationDelay: "0.4s" }}
            ></div>
          </div>
          {/* Optional: Add "thinking" text */}
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 ml-1 italic">
            Analyzing your symptoms...
          </p>
        </div>
      </div>
    </div>
  );
}
