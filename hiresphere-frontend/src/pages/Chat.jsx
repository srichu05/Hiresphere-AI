import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, User as UserIcon, Bot, FileText, ChevronRight, RefreshCw, Layers } from 'lucide-react';
import api from '../lib/api';
import Toast from '../components/ui/Toast';

const Chat = () => {
  const [searchParams] = useSearchParams();
  const analysisId = searchParams.get('analysisId');
  
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm your HireSphere AI Career Advisor. Based on your resume analysis, what would you like to discuss? I can help with formatting, skill gaps, interview prep, or career transitions." }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [contextData, setContextData] = useState(null);
  const [error, setError] = useState(null);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // If we have an analysis Id attached, fetch its context
    if (analysisId) {
      const fetchContext = async () => {
        try {
          const res = await api.get(`/api/resume/${analysisId}`);
          setContextData(res.data);
          
          // Optionally add a non-rendered internal message or just append context info text
          setMessages(prev => [
            ...prev,
            { role: 'system', isContextAlert: true, content: `Loaded resume context for top role: ${res.data.role_matches?.[0]?.role || 'Unknown'}` }
          ]);
        } catch (err) {
          console.error("Context error:", err);
          setError("Failed to load attached resume context.");
        }
      };
      fetchContext();
    }
  }, [analysisId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const newUserMsg = { role: 'user', content: inputMessage.trim() };
    const newMessages = [...messages.filter(m => !m.isContextAlert), newUserMsg]; // Strip UI alerts from API payload
    
    setMessages(prev => [...prev, newUserMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const payload = {
        messages: newMessages,
        analysis_id: analysisId || undefined,
        resume_context: contextData ? JSON.stringify({
          skills: contextData.extracted_skills,
          soft_skills: contextData.soft_skills,
          roles: contextData.role_matches
        }) : ""
      };

      const response = await api.post('/api/chat', payload);
      
      setMessages(prev => [...prev, { role: 'assistant', content: response.data.reply }]);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Failed to get AI response. Check backend connection.");
      // Pop the user message gracefully or show error alongside
      setMessages(prev => [...prev, { role: 'system', isError: true, content: 'Message failed to send.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const suggestionChips = [
    "What roles suit me?",
    "What skills am I missing?",
    "How can I improve my resume?",
    "What salary should I expect?"
  ];

  return (
    <div className="flex-grow flex h-[calc(100vh-64px)] w-full overflow-hidden">
      {error && <Toast message={error} type="error" onClose={() => setError(null)} />}

      {/* Left Sidebar (Desktop only) */}
      <div className="hidden lg:flex w-80 flex-col border-r border-white/10 bg-slate-900/50 p-6 overflow-y-auto">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <Layers className="text-pink-400" size={20} /> Active Context
        </h3>
        
        {contextData ? (
          <div className="space-y-6">
            <div className="glass-card p-4 border border-blue-500/20 bg-blue-900/10">
              <div className="flex items-center gap-2 text-sm text-blue-400 font-medium mb-2">
                <FileText size={16} /> Attached Resume
              </div>
              <p className="text-xs text-slate-400 font-mono break-all line-clamp-1">{analysisId}</p>
            </div>

            <div>
               <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-3">Top Roles</h4>
               <ul className="space-y-2">
                 {contextData.role_matches?.slice(0,3).map((r, i) => (
                   <li key={i} className="text-sm text-slate-300 flex justify-between">
                     <span>{r.role}</span>
                     <span className="text-emerald-400">{r.score}%</span>
                   </li>
                 ))}
               </ul>
            </div>

            <div>
               <h4 className="text-xs font-semibold uppercase text-slate-500 tracking-wider mb-2">Core Skills</h4>
               <div className="flex flex-wrap gap-1.5">
                 {contextData.extracted_skills?.slice(0, 10).map((s, i) => (
                   <span key={i} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded border border-white/5">{s}</span>
                 ))}
                 {(contextData.extracted_skills?.length || 0) > 10 && <span className="text-[10px] text-slate-500 px-1 py-1">+{contextData.extracted_skills.length - 10} more</span>}
               </div>
            </div>
          </div>
        ) : (
          <div className="text-center p-6 bg-slate-800/50 border border-white/5 rounded-xl border-dashed">
             <p className="text-sm text-slate-400">No active resume attached.</p>
             <p className="text-xs text-slate-500 mt-2 mt-2">Go to History to open a chat for a specific resume analysis.</p>
          </div>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative w-full h-full bg-slate-900">
        
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
          {messages.map((msg, index) => {
             if (msg.isContextAlert || msg.isError) {
               return (
                 <div key={index} className="flex justify-center">
                    <span className={`text-xs px-3 py-1 rounded-full ${msg.isError ? 'bg-red-900/30 text-red-400' : 'bg-emerald-900/30 text-emerald-400'}`}>
                      {msg.content}
                    </span>
                 </div>
               )
             }

             const isUser = msg.role === 'user';
             return (
               <div key={index} className={`flex gap-4 max-w-3xl ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
                  
                  <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border shadow-lg
                    ${isUser ? 'bg-blue-600 border-blue-400/50 text-white' : 'bg-slate-800 border-pink-500/50 text-pink-400'}`}
                  >
                    {isUser ? <UserIcon size={20} /> : <Bot size={20} />}
                  </div>

                  <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <span className="text-xs text-slate-500 mb-1 ml-1 font-medium">{isUser ? 'You' : 'HireSphere AI'}</span>
                    <div className={`px-5 py-3.5 rounded-2xl text-sm leading-relaxed tracking-wide ${
                      isUser 
                        ? 'bg-blue-600 text-white rounded-tr-sm shadow-md shadow-blue-900/20' 
                        : 'bg-slate-800/80 border border-white/10 text-slate-200 rounded-tl-sm shadow-md'
                    }`}>
                      {msg.content.split('\n').map((line, i) => (
                        <p key={i} className={i !== 0 ? 'mt-2' : ''}>{line}</p>
                      ))}
                    </div>
                  </div>
               </div>
             )
          })}
          
          {loading && (
             <div className="flex gap-4 max-w-3xl mr-auto">
                <div className="shrink-0 w-10 h-10 rounded-full bg-slate-800 border border-pink-500/50 text-pink-400 flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <div className="bg-slate-800/80 border border-white/10 px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-1.5 h-12">
                  <span className="block w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="block w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="block w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Empty State Suggestions */}
        {messages.length <= 2 && !loading && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg px-4 opacity-50 flex pointer-events-none scale-95 opacity-0 animate-fade-in-up" style={{ animationDelay: '500ms', animationFillMode: 'forwards' }}>
             {/* We can hide default suggestions if chat has begun */}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 bg-slate-900 border-t border-white/10 z-10 w-full relative">
          
          {messages.length <= 2 && (
            <div className="flex flex-wrap gap-2 mb-4 justify-center md:justify-start overflow-x-auto pb-2 px-1">
              {suggestionChips.map((chip, i) => (
                <button 
                  key={i} 
                  onClick={() => setInputMessage(chip)}
                  className="whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700 hover:border-blue-500/50 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          <div className="max-w-4xl mx-auto flex gap-3 pb-safe items-end">
            <button 
              onClick={() => setMessages([messages[0]])}
              className="p-3.5 bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700 rounded-xl transition-colors shrink-0"
              title="Clear Chat"
            >
              <RefreshCw size={20} />
            </button>

            <form onSubmit={handleSendMessage} className="flex-1 relative flex items-end">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={analysisId ? "Ask about your report..." : "Ask me anything..."}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl py-3.5 pl-4 pr-14 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none overflow-hidden max-h-32 min-h-[52px] placeholder:text-slate-500"
                rows={1}
                style={{ height: 'auto' }}
              />
              <button 
                type="submit"
                disabled={loading || !inputMessage.trim()}
                className="absolute right-2 bottom-1.5 p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg transition-colors flex items-center justify-center shrink-0"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Chat;
