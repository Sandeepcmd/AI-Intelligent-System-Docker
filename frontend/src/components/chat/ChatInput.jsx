import { useState } from 'react';
import { HiOutlinePaperAirplane } from 'react-icons/hi2';

const ChatInput = ({ onSend, disabled = false }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="glass-card flex items-end gap-3 p-3">
        <textarea
          id="chat-input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about your organization's knowledge..."
          disabled={disabled}
          rows={1}
          className="flex-1 bg-transparent border-0 text-gray-100 placeholder:text-gray-500 resize-none
                     focus:outline-none focus:ring-0 text-sm py-2 px-3 max-h-32"
          style={{ minHeight: '40px' }}
        />
        <button
          type="submit"
          disabled={!message.trim() || disabled}
          className="p-3 bg-gradient-to-r from-primary-600 to-primary-500 rounded-xl text-white
                     transition-all duration-200 hover:shadow-lg hover:shadow-primary-500/25
                     disabled:opacity-30 disabled:hover:shadow-none active:scale-95 flex-shrink-0"
        >
          <HiOutlinePaperAirplane className="w-5 h-5" />
        </button>
      </div>
    </form>
  );
};

export default ChatInput;
