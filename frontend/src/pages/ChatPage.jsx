import { useState, useEffect, useRef } from 'react';
import { HiOutlineChatBubbleLeftRight, HiOutlineSparkles } from 'react-icons/hi2';
import { chatAPI } from '../api/client';
import ChatBubble from '../components/chat/ChatBubble';
import ChatInput from '../components/chat/ChatInput';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadHistory = async () => {
    try {
      const res = await chatAPI.getHistory(1, 20);
      const history = (res.data.history || []).reverse();
      const formatted = history.flatMap((chat) => [
        { id: `q-${chat._id}`, text: chat.question, isUser: true },
        { id: `a-${chat._id}`, text: chat.answer, isUser: false, sources: chat.sources },
      ]);
      setMessages(formatted);
    } catch (err) {
      console.error('History load error:', err);
    } finally {
      setHistoryLoaded(true);
    }
  };

  const handleSend = async (question) => {
    const userMsg = { id: `user-${Date.now()}`, text: question, isUser: true };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await chatAPI.query(question);
      const aiMsg = {
        id: `ai-${Date.now()}`,
        text: res.data.answer,
        isUser: false,
        sources: res.data.sources,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorText = err.response?.data?.error || 'Sorry, I encountered an error. Please try again.';
      const errMsg = {
        id: `err-${Date.now()}`,
        text: `⚠️ ${errorText}`,
        isUser: false,
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      {/* Header */}
      <div className="mb-4">
        <h1 className="page-header flex items-center gap-2">
          <HiOutlineChatBubbleLeftRight className="w-7 h-7 text-primary-400" />
          AI Chat Assistant
        </h1>
        <p className="text-gray-400 text-sm">Ask questions about your organization's documents and knowledge</p>
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-card p-6 overflow-y-auto mb-4">
        {messages.length === 0 && historyLoaded ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500/20 to-purple-500/20 rounded-3xl flex items-center justify-center mb-6 animate-float">
              <HiOutlineSparkles className="w-10 h-10 text-primary-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-200 mb-2">How can I help you?</h3>
            <p className="text-gray-500 text-sm max-w-md">
              Ask me anything about your organization's documents, policies, or knowledge base.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {[
                'What is the leave policy?',
                'Summarize the Q4 report',
                'How do I submit expenses?',
              ].map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(q)}
                  className="text-xs px-4 py-2 bg-dark-850 border border-dark-700 rounded-xl text-gray-400 hover:text-gray-200 hover:border-primary-500/30 transition-all duration-200"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} isUser={msg.isUser} />
            ))}
            {loading && (
              <div className="flex gap-3 animate-slide-up">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                  <HiOutlineSparkles className="w-4 h-4 text-white" />
                </div>
                <div className="bg-dark-850 border border-dark-700 rounded-2xl rounded-bl-md px-5 py-4">
                  <div className="flex items-center gap-2">
                    <LoadingSpinner size="sm" />
                    <span className="text-sm text-gray-400">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={loading} />
    </div>
  );
};

export default ChatPage;
