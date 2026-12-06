import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { useChat } from "../hook/useChat";

const Dashboard = () => {
  const chat = useChat();
  const [chatInput, setChatInput] = useState("");
  const [attachedFile, setAttachedFile] = useState(null); // image / audio / PDF
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setAttachedFile(file);
  };
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const chats = useSelector((state) => state.chat.chats);
  const currentChatId = useSelector((state) => state.chat.currentChatId);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    chat.initializeSocketConnection();
    chat.handleGetChats();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, currentChatId]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  }, [chatInput]);

  const handleSubmitMessage = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed && !attachedFile) return;
    chat.handleSendMessage({ message: trimmed, chatId: currentChatId, file: attachedFile });
    setChatInput("");
    setAttachedFile(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmitMessage(e);
    }
  };

  const openChat = (chatId) => {
    chat.handleOpenChat(chatId, chats);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleNewChat = () => {
    chat.handleNewChat();
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation();
    chat.handleDeleteChat(chatId, currentChatId);
  };

  const currentMessages = chats[currentChatId]?.messages || [];

  return (
    <div className="flex h-screen bg-[#212121] text-white overflow-hidden">

      {/* ─── Sidebar ─────────────────────────────────────────── */}
      <aside
        className={`
          flex flex-col bg-[#171717] shrink-0 transition-all duration-300 ease-in-out overflow-hidden
          ${isSidebarOpen ? "w-64" : "w-0 md:w-0"}
        `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-3 py-3 h-14 shrink-0">
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
            title="Close sidebar"
          >
            <SidebarIcon />
          </button>
          <button
            onClick={handleNewChat}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
            title="New chat"
          >
            <EditIcon />
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5">
          {Object.values(chats).length === 0 ? (
            <p className="text-xs text-gray-600 text-center mt-8 px-4">No conversations yet</p>
          ) : (
            Object.values(chats)
              .slice()
              .reverse()
              .map((session) => {
                const isActive = currentChatId === session.id;
                return (
                  <div
                    key={session.id}
                    onClick={() => openChat(session.id)}
                    className={`
                      group relative flex items-center justify-between rounded-lg px-3 py-2.5 cursor-pointer text-sm
                      transition-colors duration-150
                      ${isActive ? "bg-white/10 text-white" : "text-gray-300 hover:bg-white/5 hover:text-white"}
                    `}
                  >
                    <span className="truncate pr-6 text-[13px]">
                      {session.title || "New conversation"}
                    </span>
                    <button
                      onClick={(e) => handleDeleteChat(e, session.id)}
                      className="absolute right-2 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-500/20 text-gray-500 hover:text-red-400 transition-all"
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                );
              })
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="shrink-0 px-3 py-3 border-t border-white/5">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold">Z</span>
            </div>
            <span className="text-sm text-gray-300 truncate">Zarvis AI</span>
          </div>
        </div>
      </aside>

      {/* ─── Main Chat Area ───────────────────────────────────── */}
      <main className="flex flex-col flex-1 min-w-0 h-full relative">

        {/* Top Bar */}
        <header className="flex items-center h-14 px-4 shrink-0 gap-3">
          {!isSidebarOpen && (
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                title="Open sidebar"
              >
                <SidebarIcon />
              </button>
              <button
                onClick={handleNewChat}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                title="New chat"
              >
                <EditIcon />
              </button>
            </div>
          )}
          <span className="text-[15px] font-semibold text-gray-200">
            {currentChatId ? (chats[currentChatId]?.title || "New conversation") : "Zarvis AI"}
          </span>
        </header> 

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {!currentChatId ? (
            /* Welcome Screen */
            <div className="flex flex-col items-center justify-center h-full px-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(99,102,241,0.3)]">
                <ZarvisIcon />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">
                What can I help with?
              </h1>
              <p className="text-gray-500 text-sm max-w-sm">
                Ask me anything. I'm Zarvis, your intelligent AI assistant.
              </p>

              {/* Suggestion chips */}
              <div className="grid grid-cols-2 gap-2 mt-8 max-w-lg w-full">
                {[
                  "Explain quantum computing",
                  "Write a React component",
                  "Plan my week",
                  "Debug my code",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setChatInput(suggestion)}
                    className="text-left text-sm px-4 py-3 rounded-xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all duration-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Chat Messages */
            <div className="max-w-3xl mx-auto w-full px-4 py-8 space-y-8">
              {currentMessages.map((message, index) => (
                <div
                  key={message._id || index}
                  className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Avatar */}
                  {message.role !== "user" && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                      <ZarvisIconSm />
                    </div>
                  )}

                  {/* Bubble */}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "bg-[#2f2f2f] text-white rounded-tr-sm"
                        : "text-gray-100"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* ─── Input Box (always at bottom) ─────────────────── */}
        <div className="shrink-0 px-4 pb-4 pt-2">
          <div className="max-w-3xl mx-auto">
            {attachedFile && (
              <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-gray-200">
                📎 {attachedFile.name}
                <button type="button" onClick={() => setAttachedFile(null)} className="text-gray-400 hover:text-white">✕</button>
              </div>
            )}
            <form
              onSubmit={handleSubmitMessage}
              className="relative flex items-end gap-3 rounded-3xl bg-[#2f2f2f] border border-white/10 px-4 py-3 shadow-lg focus-within:border-white/20 transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,audio/*,application/pdf"
                className="hidden"
                onChange={handleFileChange}
              />
              <button
                type="button"
                title="Attach image, audio or PDF"
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-40"
              >
                <PaperclipIcon />
              </button>
              <textarea
                ref={textareaRef}
                rows={1}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message Zarvis..."
                className="flex-1 resize-none bg-transparent text-white text-sm placeholder:text-gray-500 outline-none leading-6 max-h-[200px] overflow-y-auto"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() && !attachedFile}
                className={`
                  shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200
                  ${chatInput.trim() || attachedFile
                    ? "bg-white text-black hover:bg-gray-200 shadow-sm"
                    : "bg-white/10 text-gray-600 cursor-not-allowed"}
                `}
              >
                <UpArrowIcon />
              </button>
            </form>
            <p className="text-center text-[11px] text-gray-600 mt-2">
              Zarvis AI can make mistakes. Developed by Vijay Singh Dobal.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

/* ─── SVG Icon Components ──────────────────────────────────── */

const PaperclipIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);

const SidebarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M9 3v18" />
  </svg>
);

const EditIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

const UpArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </svg>
);

const ZarvisIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const ZarvisIconSm = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

export default Dashboard;
