import React from 'react';

const SkillBadge = ({ skill, variant = 'technical' }) => {
  const styles = {
    technical: 'bg-blue-600/20 text-blue-300 border border-blue-500/30',
    soft: 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30',
    missing: 'bg-red-600/10 text-red-300 border border-red-500/50'
  };

  const currentStyle = styles[variant] || styles.technical;

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm ${currentStyle}`}>
      {skill}
    </span>
  );
};

export default SkillBadge;
