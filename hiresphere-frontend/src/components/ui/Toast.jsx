import React, { useEffect } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!message) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border backdrop-blur-md
        ${type === 'success' 
          ? 'bg-emerald-900/50 border-emerald-500/50 text-emerald-100' 
          : 'bg-red-900/50 border-red-500/50 text-red-100'}`}
      >
        {type === 'success' ? <CheckCircle size={20} className="text-emerald-400" /> : <XCircle size={20} className="text-red-400" />}
        <span className="font-medium">{message}</span>
      </div>
    </div>
  );
};

export default Toast;
