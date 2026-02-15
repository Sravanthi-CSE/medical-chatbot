import { Send } from "lucide-react";
import { memo } from "react";

function ChatInput({ value, onChange, onSubmit, disabled }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit();
    }
  };

  // Check if button should be disabled
  const isButtonDisabled = disabled || !value.trim();

  return (
    <form
      onSubmit={handleSubmit}
      className="p-3 md:p-4 bg-white dark:bg-[#0a0e27] border-t-2 border-gray-200 dark:border-[#213047] shadow-md dark:shadow-lg transition-colors duration-300"
    >
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Describe your symptoms..."
          className="flex-1 px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border-2 border-gray-200 dark:border-[#213047] dark:bg-[#0f1b2a] dark:text-white rounded-lg focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-500 dark:focus:shadow-md dark:focus:shadow-cyan-500/20 transition-all disabled:bg-gray-100 dark:disabled:bg-slate-800 disabled:cursor-not-allowed"
        />
        <button
          type="submit"
          disabled={isButtonDisabled}
          className="bg-gradient-to-r from-cyan-600 to-blue-700 dark:from-cyan-700 dark:to-blue-800 hover:from-cyan-700 hover:to-blue-800 dark:hover:from-cyan-600 dark:hover:to-blue-700 text-white px-3 md:px-6 py-2 md:py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 md:gap-2 font-medium text-sm md:text-base shadow-md hover:shadow-lg"
        >
          <Send size={18} />
          <span className="hidden sm:inline">Send</span>
        </button>
      </div>
    </form>
  );
}

// Memoize component to prevent re-renders
export default memo(ChatInput, (prevProps, nextProps) => {
  // Return true if props are the same (component should NOT re-render)
  return (
    prevProps.value === nextProps.value &&
    prevProps.disabled === nextProps.disabled &&
    prevProps.onChange === nextProps.onChange &&
    prevProps.onSubmit === nextProps.onSubmit
  );
});
