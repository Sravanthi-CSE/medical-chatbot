import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle, Plus, RotateCcw } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import ChatBubble from "../components/ChatBubble";
import ChatInput from "../components/ChatInput";
import TypingIndicator from "../components/TypingIndicator";
import SmartSuggestions from "../components/SmartSuggestions";
import { consultationEngine } from "../services/consultationEngine";
import { useAuth } from "../hooks/useAuth";

export default function ChatbotPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // User identity for session management
  const userId = user?.id || "anonymous";
  const userEmail = user?.email || "user@example.com";
  const userName = user?.name || "User";

  const [chat, setChat] = useState(() => {
    const saved = localStorage.getItem("medChat");
    return saved ? JSON.parse(saved) : [];
  });

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(true);
  const [currentSymptom, setCurrentSymptom] = useState(null);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages appear
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  // On mount, if chat is empty, add a friendly greeting
  useEffect(() => {
    if (!chat || chat.length === 0) {
      const hour = new Date().getHours();
      const name = userName.split(" ")[0];
      const greeting = hour < 12 ? `Good morning, ${name}! 👋 How are you feeling today?` : hour < 18 ? `Good afternoon, ${name}! 👋 How are you feeling today?` : `Good evening, ${name}! 👋 How are you feeling today?`;
      setChat([
        {
          id: Date.now(),
          bot: true,
          text: greeting
        }
      ]);
    }
  }, []);

  // Save chat history
  useEffect(() => {
    localStorage.setItem("medChat", JSON.stringify(chat));
  }, [chat]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      bot: false,
      text: input
    };
    setChat((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate typing delay
    await new Promise((resolve) => setTimeout(resolve, 1200));

    try {
      // Process message with user isolation
      const response = await consultationEngine.processConsultationMessage(
        userId,
        userEmail,
        userName,
        input
      );

      // Track current symptom for smart suggestions (only for ongoing consultations, not assessments)
      if (response.symptom && response.type !== "assessment") {
        setCurrentSymptom(response.symptom);
      }
      // Clear suggestions when reaching assessment phase
      if (response.type === "assessment") {
        setCurrentSymptom(null);
      }

      // Add bot message
      const botMessage = {
        id: Date.now() + 1,
        bot: true,
        text: response.response
      };

      setChat((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error processing message:", error);
      
      const errorMessage = {
        id: Date.now() + 1,
        bot: true,
        text: "I encountered an issue. Please try again."
      };
      setChat((prev) => [...prev, errorMessage]);
    }

    setIsLoading(false);
  };

  const handleSelectSuggestion = (suggestion) => {
    setInput(suggestion);
    // Optionally auto-submit: handleSendMessage();
  };

  const handleClearChat = () => {
    // Clear UI chat
    setChat([]);
    setCurrentSymptom(null);
    
    // Clear session and localStorage
    consultationEngine.endConsultation(userId, userEmail);
    localStorage.removeItem("medChat");
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-140px)] flex flex-col bg-gradient-to-b from-slate-50 to-white dark:bg-[#0a0e27] rounded-2xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-600 to-blue-700 dark:from-[#0f1b2a] dark:to-[#132c42] dark:border-b dark:border-[#213047] text-white px-4 md:px-6 py-4 shadow-md dark:shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex-1 flex items-center gap-3">
              <div className="bg-white bg-opacity-20 dark:bg-opacity-10 p-2 rounded-lg">
                <MessageCircle size={28} className="text-white dark:text-cyan-300" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">Medical AI Chat</h1>
                <p className="text-blue-100 dark:text-gray-300 text-sm mt-1">
                  Welcome, {userName}! Describe your symptoms for AI consultation.
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={handleClearChat}
                className="bg-white hover:bg-gray-100 text-cyan-700 font-semibold px-4 md:px-5 py-2 rounded-lg flex items-center gap-2 text-sm md:text-base transition-all shadow-md hover:shadow-lg dark:bg-gradient-to-r dark:from-cyan-600 dark:to-blue-600 dark:text-white dark:hover:from-cyan-500 dark:hover:to-blue-500"
              >
                <Plus size={18} />
                New Chat
              </button>
              <button
                onClick={() => navigate('/dashboard/history')}
                className="bg-white dark:bg-[#0f1b2a] dark:border dark:border-cyan-500 bg-opacity-20 dark:bg-opacity-100 hover:bg-opacity-30 dark:hover:bg-[#132c42] text-white dark:text-cyan-400 px-3 md:px-4 py-2 rounded-lg flex items-center gap-2 text-sm md:text-base transition-all shadow-sm"
              >
                📊 History
              </button>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-3 md:p-6 space-y-4 bg-gray-50 dark:bg-[#0a0e27]">
          {chat.map((message) => (
            <ChatBubble
              key={message.id}
              message={message.text}
              isBot={message.bot}
            />
          ))}

          {/* Smart Suggestions - Show relevant questions */}
          {!isLoading && currentSymptom && (
            <SmartSuggestions 
              currentSymptom={currentSymptom}
              onSelectSuggestion={handleSelectSuggestion}
            />
          )}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex gap-2 p-4 bg-gradient-to-r from-cyan-600 to-blue-700 dark:from-[#0f1b2a] dark:to-[#132c42] dark:border dark:border-[#213047] rounded-lg max-w-md shadow-md">
              <TypingIndicator />
            </div>
          )}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <ChatInput
          value={input}
          onChange={setInput}
          onSubmit={handleSendMessage}
          disabled={isLoading}
        />
      </div>
    </DashboardLayout>
  );
}
