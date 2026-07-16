import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, MessageSquare, History, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import api from '../lib/api';
import AnalysisCard from '../components/ui/AnalysisCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Toast from '../components/ui/Toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/api/resume/history/all');
        const sorted = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setRecentAnalyses(sorted.slice(0, 3)); // Get top 3
      } catch (err) {
        console.error('Error fetching history:', err);
        setError('Failed to load recent analyses');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const actionCards = [
    {
      title: 'Analyze Resume',
      desc: 'Upload a new PDF or Text resume',
      icon: <UploadCloud size={32} className="text-emerald-400" />,
      link: '/upload',
      bgClass: 'bg-emerald-900/30 border-emerald-500/30'
    },
    {
      title: 'AI Chat',
      desc: 'Ask questions about your career',
      icon: <MessageSquare size={32} className="text-pink-400" />,
      link: '/chat',
      bgClass: 'bg-pink-900/30 border-pink-500/30'
    },
    {
      title: 'View History',
      desc: 'See past reports and benchmarks',
      icon: <History size={32} className="text-blue-400" />,
      link: '/history',
      bgClass: 'bg-blue-900/30 border-blue-500/30'
    }
  ];

  return (
    <div className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 h-full">
      {error && <Toast message={error} type="error" onClose={() => setError(null)} />}
      
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'User'} 👋</h1>
        <p className="text-slate-400">Ready to level up your career today?</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        {actionCards.map((card, i) => (
          <Link key={i} to={card.link} className="glass-card p-6 flex flex-col items-start group hover:-translate-y-1 transition-all">
            <div className={`p-4 rounded-xl border mb-4 group-hover:scale-110 transition-transform ${card.bgClass}`}>
              {card.icon}
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">{card.title}</h3>
            <p className="text-slate-400 text-sm mb-4">{card.desc}</p>
            <span className="mt-auto flex items-center text-sm font-medium text-white opacity-80 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
              Get Started <ArrowRight size={16} className="ml-1" />
            </span>
          </Link>
        ))}
      </div>

      <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4">
        <h2 className="text-2xl font-bold">Recent Analyses</h2>
        <Link to="/history" className="text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors">View All</Link>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center">
           <LoadingSpinner size="lg" />
        </div>
      ) : recentAnalyses.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-6">
          {recentAnalyses.map(analysis => (
            <AnalysisCard key={analysis.id} analysis={analysis} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-12 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/10">
          <UploadCloud size={48} className="text-slate-600 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No analyses yet</h3>
          <p className="text-slate-400 max-w-md mx-auto mb-6">You haven't uploaded any resumes. Upload your first resume to get detailed AI-powered insights.</p>
          <Link to="/upload" className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-6 py-2 pb-3 font-semibold transition-all">
            Upload Resume
          </Link>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
