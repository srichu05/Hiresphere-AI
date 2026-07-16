import React, { useState, useEffect } from 'react';
import { Clock, FileSearch } from 'lucide-react';
import api from '../lib/api';
import AnalysisCard from '../components/ui/AnalysisCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Toast from '../components/ui/Toast';

const History = () => {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/api/resume/history/all');
        const sorted = response.data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setAnalyses(sorted);
      } catch (err) {
        console.error('Error fetching history:', err);
        setError('Failed to load analysis history.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      {error && <Toast message={error} type="error" onClose={() => setError(null)} />}

      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Clock className="text-blue-400" size={32} /> Analysis History
        </h1>
        <p className="text-slate-400">Browse all your past resume analyses.</p>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-card p-6 h-48 animate-pulse">
              <div className="h-4 bg-slate-700 rounded w-3/4 mb-4"></div>
              <div className="h-3 bg-slate-700 rounded w-1/2 mb-3"></div>
              <div className="h-3 bg-slate-700 rounded w-1/3 mb-6"></div>
              <div className="h-3 bg-slate-700 rounded w-1/4 mt-auto"></div>
            </div>
          ))}
        </div>
      ) : analyses.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {analyses.map((analysis) => (
            <AnalysisCard key={analysis.id} analysis={analysis} />
          ))}
        </div>
      ) : (
        <div className="glass-card p-16 flex flex-col items-center justify-center text-center border-dashed border-2 border-white/10">
          <FileSearch size={56} className="text-slate-600 mb-6" />
          <h3 className="text-2xl font-semibold mb-3">No analyses found</h3>
          <p className="text-slate-400 max-w-md mx-auto mb-8">
            You haven't uploaded any resumes yet. Start by uploading your first resume and get instant AI-powered career insights.
          </p>
          <a href="/upload" className="bg-blue-700 hover:bg-blue-600 text-white rounded-xl px-8 py-3 font-semibold transition-all shadow-lg shadow-blue-900/40">
            Upload Resume
          </a>
        </div>
      )}
    </div>
  );
};

export default History;
