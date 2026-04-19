import { useState, useEffect } from 'react';
import { HiCheckCircle, HiXCircle, HiInformationCircle, HiXMark } from 'react-icons/hi2';

const Toast = ({ message, type = 'info', duration = 4000, onClose }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <HiCheckCircle className="w-5 h-5 text-emerald-400" />,
    error: <HiXCircle className="w-5 h-5 text-red-400" />,
    info: <HiInformationCircle className="w-5 h-5 text-primary-400" />,
  };

  const borders = {
    success: 'border-emerald-500/30',
    error: 'border-red-500/30',
    info: 'border-primary-500/30',
  };

  return (
    <div
      className={`fixed top-4 right-4 z-50 glass-card ${borders[type]} p-4 flex items-center gap-3 min-w-[300px] max-w-[450px] shadow-2xl transition-all duration-300 ${
        visible ? 'animate-slide-up opacity-100' : 'opacity-0 translate-y-[-10px]'
      }`}
    >
      {icons[type]}
      <p className="text-sm text-gray-200 flex-1">{message}</p>
      <button onClick={() => { setVisible(false); setTimeout(onClose, 300); }} className="text-gray-500 hover:text-gray-300 transition-colors">
        <HiXMark className="w-4 h-4" />
      </button>
    </div>
  );
};

export default Toast;
