import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Markdown from 'react-markdown';
import { MessageSquare, Download, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';
import api from '../lib/api';
import SkillBadge from '../components/ui/SkillBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Toast from '../components/ui/Toast';

const Analysis = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const response = await api.get(`/api/resume/${id}`);
        setData(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load analysis results. Make sure backend is running.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, [id]);

  const handleDownload = () => {
    if (!data) return;
    const reportText = `
HIRESPHERE AI RESUME ANALYSIS
=============================
Date: ${new Date(data.created_at).toLocaleString()}

TECHNICAL SKILLS:
${data.extracted_skills?.join(', ')}

SOFT SKILLS:
${data.soft_skills?.join(', ')}

TOP ROLE MATCHES:
${data.role_matches?.map(r => `- ${r.role}: ${r.score}%`).join('\n')}

AI SUMMARY:
${data.ai_summary}
`;
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Resume_Analysis_${id.substring(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center min-h-[500px]">
        <LoadingSpinner size="lg" className="mb-4" />
        <p className="text-slate-400 font-medium">Retrieving analysis...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-grow flex items-center justify-center p-4">
        <div className="glass-card p-8 border-red-500/30 w-full max-w-lg text-center">
           <AlertCircle size={48} className="text-red-400 mx-auto mb-4" />
           <h2 className="text-xl font-bold mb-2">Error Loading Report</h2>
           <p className="text-slate-400 mb-6">{error || 'Analysis not found'}</p>
           <Link to="/history" className="text-blue-400 hover:text-blue-300 font-medium">Return to History</Link>
        </div>
      </div>
    );
  }

  const topRoles = data.role_matches?.slice(0, 3) || [];
  const chartData = (data.role_matches?.slice(0, 5) || []).map(r => ({
    name: r.role,
    score: r.score
  }));

  return (
    <div className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h1 className="text-3xl font-bold text-white mb-2">Analysis Results</h1>
            <p className="text-slate-400 text-sm">Report ID: <span className="font-mono text-xs ml-1 bg-slate-800 px-2 py-1 rounded">{id}</span></p>
         </div>
         <div className="flex gap-3 w-full md:w-auto">
            <button 
              onClick={handleDownload}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white rounded-lg transition-colors font-medium text-sm"
            >
              <Download size={16} /> Download
            </button>
            <Link 
              to={`/chat?analysisId=${id}`}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 bg-pink-600 hover:bg-pink-500 text-white rounded-lg transition-colors font-medium text-sm shadow-lg shadow-pink-900/30"
            >
              <MessageSquare size={16} /> Discuss with AI
            </Link>
         </div>
      </div>

      {/* Grid Layout */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column (Skills & Chart) */}
        <div className="lg:col-span-1 border-r border-white/5 space-y-8 pr-0 lg:pr-8">
           
           {/* Skills Overview */}
           <div className="glass-card p-6">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
                <CheckCircle2 className="text-emerald-400" size={24} /> Skill Extraction
              </h2>
              
              <div className="mb-6">
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Technical Skills</h3>
                <div className="flex flex-wrap gap-2">
                   {data.extracted_skills?.length > 0 ? data.extracted_skills.map((s, i) => (
                     <SkillBadge key={i} skill={s} variant="technical" />
                   )) : <span className="text-sm text-slate-500 italic">None extracted</span>}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Soft Skills</h3>
                <div className="flex flex-wrap gap-2">
                   {data.soft_skills?.length > 0 ? data.soft_skills.map((s, i) => (
                     <SkillBadge key={i} skill={s} variant="soft" />
                   )) : <span className="text-sm text-slate-500 italic">None extracted</span>}
                </div>
              </div>
           </div>

           {/* Role Match Chart */}
           <div className="glass-card p-6 min-h-[350px]">
              <h2 className="text-xl font-bold mb-6 border-b border-white/10 pb-4">Top Role Matches</h2>
              <div className="h-[250px] w-full -ml-4">
                 <ResponsiveContainer width="100%" height="100%">
                    <BarChart layout="vertical" data={chartData} margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                       <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
                       <XAxis type="number" domain={[0, 100]} hide />
                       <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={120} tickLine={false} axisLine={false} />
                       <Tooltip 
                         cursor={{fill: '#1e293b'}} 
                         contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                         formatter={(value) => [`${value}% Match`, 'Score']}
                       />
                       <Bar dataKey="score" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                 </ResponsiveContainer>
              </div>
           </div>

        </div>

        {/* Right Column (Gap Analysis & Markdown) */}
        <div className="lg:col-span-2 space-y-8">
           
           {/* Gap Analysis Tabs */}
           <div className="glass-card p-6">
              <h2 className="text-xl font-bold mb-6 border-b border-white/10 pb-4 text-white">Gap Analysis</h2>
              {topRoles.length > 0 ? (
                <div>
                   <div className="flex space-x-2 border-b border-white/10 mb-6">
                      {topRoles.map((role, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveTab(idx)}
                          className={`px-4 py-2 font-medium text-sm transition-colors border-b-2 ${
                            activeTab === idx 
                              ? 'border-blue-500 text-blue-400' 
                              : 'border-transparent text-slate-400 hover:text-slate-300'
                          }`}
                        >
                          {role.role}
                        </button>
                      ))}
                   </div>
                   
                   <div className="animate-in fade-in">
                      <h3 className="text-sm font-semibold text-slate-300 mb-4">
                        Missing Skills to Target for: <span className="text-white">{topRoles[activeTab]?.role}</span>
                      </h3>
                      <div className="bg-red-900/10 border border-red-500/20 rounded-xl p-6">
                        <div className="flex flex-wrap gap-2 mb-4">
                          {data.gap_analysis && data.gap_analysis[topRoles[activeTab]?.role]?.length > 0 ? (
                             data.gap_analysis[topRoles[activeTab].role].map((missing, i) => (
                               <SkillBadge key={i} skill={missing} variant="missing" />
                             ))
                          ) : (
                             <span className="text-sm text-emerald-400">Excellent match! No major core gaps identified.</span>
                          )}
                        </div>
                        <p className="text-sm text-slate-400 bg-slate-900/50 p-4 rounded-lg flex gap-3 items-start">
                          <AlertCircle size={18} className="text-blue-400 shrink-0 mt-0.5" />
                          <span>Review the AI Summary below for personalized recommendations on how to acquire these missing skills and position yourself better for this role.</span>
                        </p>
                      </div>
                   </div>
                </div>
              ) : (
                <p className="text-sm text-slate-400">Not enough data for gap analysis.</p>
              )}
           </div>

           {/* AI Summary Section */}
           <div className="glass-card p-6 lg:p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-[80px] -z-10 group-hover:bg-blue-500/20 transition-colors"></div>
              
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
                <Sparkles className="text-blue-400" size={24} /> AI Evaluation Summary
              </h2>
              
              <div className="prose prose-invert prose-blue max-w-none text-slate-300
                prose-h1:text-xl md:prose-h1:text-2xl prose-h2:text-lg md:prose-h2:text-xl
                prose-a:text-blue-400 hover:prose-a:text-blue-300
                prose-li:marker:text-blue-500">
                 <Markdown>{data.ai_summary || "_No summary generated._"}</Markdown>
              </div>
           </div>

        </div>

      </div>
    </div>
  );
};

export default Analysis;
