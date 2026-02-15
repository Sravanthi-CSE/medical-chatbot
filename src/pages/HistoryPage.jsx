import { useState, useEffect } from "react";
import { MessageSquare, Trash2, Copy, ExternalLink } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";

export default function HistoryPage() {
  const [chatHistory, setChatHistory] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);

  useEffect(() => {
    // Load current chat from localStorage
    const saved = localStorage.getItem("medChat");
    if (saved) {
      const chats = JSON.parse(saved);
      setChatHistory([
        {
          id: 1,
          timestamp: new Date().toLocaleString(),
          preview: chats.slice(1, 3)
            .filter((c) => !c.bot)
            .map((c) => c.text)
            .join(" • ") || "No messages",
          fullChat: chats
        }
      ]);
    }
  }, []);

  const handleCopyChat = (chat) => {
    const formattedChat = chat.fullChat
      .map((msg) => `${msg.bot ? "Bot" : "You"}: ${msg.text}`)
      .join("\n\n");
    navigator.clipboard.writeText(formattedChat);
    alert("Chat copied to clipboard!");
  };

  const handleDeleteChat = (chatId) => {
    if (window.confirm("Are you sure you want to delete this chat?")) {
      setChatHistory(chatHistory.filter((c) => c.id !== chatId));
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
            Chat History
          </h1>
          <p className="text-gray-600 mt-2">
            View and manage your previous medical consultations
          </p>
        </div>

        {chatHistory.length === 0 ? (
          // Empty state
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="text-blue-600" size={40} />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              No chat history yet
            </h3>
            <p className="text-gray-600">
              Start a conversation with the AI Health Assistant to see your chat
              history here.
            </p>
          </div>
        ) : (
          // Chat history grid
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {chatHistory.map((chat) => (
              <div
                key={chat.id}
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden"
              >
                {/* Card header */}
                <div
                  onClick={() =>
                    setSelectedChat(selectedChat?.id === chat.id ? null : chat)
                  }
                  className="bg-gradient-to-r from-blue-600 to-teal-500 text-white p-6 cursor-pointer hover:from-blue-700 hover:to-teal-600 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <MessageSquare size={24} />
                        <span className="text-sm font-semibold opacity-80">
                          {chat.timestamp}
                        </span>
                      </div>
                      <p className="text-blue-50 mt-3 line-clamp-2">
                        {chat.preview}
                      </p>
                    </div>
                    <ExternalLink size={20} className="flex-shrink-0 ml-2" />
                  </div>
                </div>

                {/* Card body */}
                <div className="p-6">
                  <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                    {chat.fullChat.slice(0, 4).map((msg, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-lg ${
                          msg.bot
                            ? "bg-blue-50 border-l-4 border-blue-500"
                            : "bg-gray-50 border-l-4 border-purple-500"
                        }`}
                      >
                        <p className="text-xs font-bold mb-1">
                          {msg.bot ? "🤖 AI Assistant" : "👤 You"}
                        </p>
                        <p className="text-sm text-gray-700 line-clamp-2">
                          {msg.text}
                        </p>
                      </div>
                    ))}
                    {chat.fullChat.length > 4 && (
                      <p className="text-center text-gray-500 text-sm">
                        +{chat.fullChat.length - 4} more messages
                      </p>
                    )}
                  </div>

                  {/* Card footer */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleCopyChat(chat)}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-50 text-blue-600 font-semibold py-2 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      <Copy size={18} />
                      <span className="hidden sm:inline">Copy</span>
                    </button>
                    <button
                      onClick={() => handleDeleteChat(chat.id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 font-semibold py-2 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <Trash2 size={18} />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
