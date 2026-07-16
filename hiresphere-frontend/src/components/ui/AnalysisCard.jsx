import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Calendar, Code, ChevronRight } from 'lucide-react';

const AnalysisCard = ({ analysis }) => {
  const { id, created_at, role_matches, technical_skills } = analysis;
  
  const topRole = role_matches && role_matches.length > 0 ? role_matches[0].role : 'Unknown Role';
  const score = role_matches && role_matches.length > 0 ? role_matches[0].score : 0;
  
  const date = new Date(created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <Link to={`/analysis/${id}`} className="block group">
      <div className="glass-card p-6 h-full transition-all duration-300 hover:bg-white/10 hover:-translate-y-1 hover:shadow-blue-900/40">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2 text-blue-400">
            <FileText size={20} />
            <h3 className="font-semibold text-lg text-slate-100 truncate max-w-[200px]">{topRole}</h3>
          </div>
          <div className="flex items-center justify-center bg-blue-900/50 border border-blue-500/30 text-blue-300 px-2 py-1 rounded-md text-sm font-bold">
            {score.toFixed(1)}%
          </div>
        </div>
        
        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Calendar size={16} />
            <span>{date}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Code size={16} />
            <span>{technical_skills?.length || 0} Technical Skills Found</span>
          </div>
        </div>

        <div className="flex items-center text-sm font-medium text-blue-400 group-hover:text-blue-300 transition-colors">
          View Analysis <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );
};

export default AnalysisCard;
