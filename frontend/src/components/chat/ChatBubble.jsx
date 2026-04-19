import { HiOutlineSparkles, HiOutlineUser } from 'react-icons/hi2';

const ChatBubble = ({ message, isUser = false }) => {
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''} animate-slide-up`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser
            ? 'bg-primary-500/20 text-primary-400'
            : 'bg-gradient-to-br from-purple-500 to-pink-500 text-white'
        }`}
      >
        {isUser ? <HiOutlineUser className="w-4 h-4" /> : <HiOutlineSparkles className="w-4 h-4" />}
      </div>

      {/* Message */}
      <div
        className={`max-w-[75%] rounded-2xl px-5 py-3 ${
          isUser
            ? 'bg-primary-600 text-white rounded-br-md'
            : 'bg-dark-850 border border-dark-700 text-gray-200 rounded-bl-md'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>

        {/* Sources */}
        {!isUser && message.sources?.length > 0 && (
          <div className="mt-3 pt-3 border-t border-dark-700/50">
            <p className="text-[10px] uppercase tracking-wider text-gray-500 mb-1.5">Sources</p>
            <div className="flex flex-wrap gap-1.5">
              {message.sources.map((source, i) => (
                <span
                  key={i}
                  className="text-[11px] px-2 py-0.5 bg-dark-900 rounded-md text-gray-400 border border-dark-700"
                >
                  {source.documentName}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;
