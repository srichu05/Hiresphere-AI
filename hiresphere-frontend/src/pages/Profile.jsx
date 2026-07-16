import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, LogOut, ShieldCheck, CalendarDays } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { supabase } from '../lib/supabase';

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown';

  return (
    <div className="flex-grow flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="glass-card p-8 md:p-10">
          {/* Avatar */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-900/30 mb-4">
              {user?.user_metadata?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h2 className="text-2xl font-bold text-white">
              {user?.user_metadata?.full_name || 'User'}
            </h2>
            <span className="mt-1 inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-900/30 px-2 py-0.5 rounded-full border border-emerald-500/30">
              <ShieldCheck size={12} /> Verified
            </span>
          </div>

          {/* Info Cards */}
          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-4 p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl">
              <div className="p-2 bg-blue-900/30 rounded-lg">
                <Mail className="text-blue-400" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Email</p>
                <p className="text-white font-medium">{user?.email || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl">
              <div className="p-2 bg-emerald-900/30 rounded-lg">
                <User className="text-emerald-400" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Full Name</p>
                <p className="text-white font-medium">{user?.user_metadata?.full_name || 'Not set'}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl">
              <div className="p-2 bg-purple-900/30 rounded-lg">
                <CalendarDays className="text-purple-400" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Member Since</p>
                <p className="text-white font-medium">{createdAt}</p>
              </div>
            </div>
          </div>

          {/* Sign Out */}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-2 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-400 hover:text-red-300 rounded-xl font-semibold transition-all"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
