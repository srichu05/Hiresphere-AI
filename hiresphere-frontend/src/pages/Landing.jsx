import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { BrainCircuit, Search, Rocket, MessageSquare, BarChart } from 'lucide-react';
import { useAuth } from '../context/auth-context';

const Landing = () => {
  const { session } = useAuth();
  
  if (session) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex-grow flex flex-col items-center">
      
      {/* Hero Section */}
      <section className="w-full relative overflow-hidden pt-20 pb-32 px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-900/40 rounded-full blur-[120px] -z-10"></div>
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-900/30 text-blue-300 text-sm font-medium mb-8 animate-fade-in-up">
          <Rocket size={16} /> <span>Now integrated with Gemini AI</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 max-w-4xl">
          AI-Powered <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Resume Analysis</span> & Career Guidance
        </h1>
        
        <p className="text-lg md:text-xl text-slate-300 mb-12 max-w-2xl font-light">
          Upload your resume and instantly discover matched roles, missing skills, and tailored advice using advanced AI evaluation.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-md">
          <Link to="/signup" className="bg-blue-700 hover:bg-blue-600 text-white rounded-xl px-8 py-4 font-semibold text-lg transition-all shadow-lg shadow-blue-900/40 hover:scale-105 flex-1 select-none">
            Get Started Free
          </Link>
          <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })} className="glass-card hover:bg-white/10 text-white rounded-xl px-8 py-4 font-semibold text-lg transition-all flex-1 select-none">
            See Demo
          </button>
        </div>

        {/* Stats Bar */}
        <div className="mt-20 pt-10 border-t border-white/10 w-full max-w-4xl flex flex-wrap justify-center gap-8 md:gap-24 text-center">
           <div>
             <h3 className="text-3xl font-bold text-white mb-2">500+</h3>
             <p className="text-slate-400">Skills Mapped</p>
           </div>
           <div>
             <h3 className="text-3xl font-bold text-emerald-400 mb-2">50+</h3>
             <p className="text-slate-400">Job Roles</p>
           </div>
           <div>
             <h3 className="text-3xl font-bold text-blue-400 mb-2">Instant</h3>
             <p className="text-slate-400">Analysis</p>
           </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="w-full bg-slate-900/50 py-24 px-4 sm:px-6 lg:px-8 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to level up</h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">Our AI engine breaks down your experience into actionable insights.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Search size={28} className="text-blue-400"/>, title: "Resume Analysis", desc: "Deep extraction of context, standardizing your raw experience into structured data." },
              { icon: <BrainCircuit size={28} className="text-emerald-400"/>, title: "Skill Extraction", desc: "Smart classification of technical and soft skills mapped directly to industry standards." },
              { icon: <BarChart size={28} className="text-purple-400"/>, title: "Job Matching", desc: "Similarity scoring mapping your current skillset to optimal real-world job titles." },
              { icon: <MessageSquare size={28} className="text-pink-400"/>, title: "AI Chat", desc: "A personalized AI assistant focused entirely on optimizing your career path." },
            ].map((feature, i) => (
              <div key={i} className="glass-card p-8 hover:-translate-y-2 transition-transform">
                <div className="bg-slate-800 p-3 rounded-lg w-fit mb-6 border border-white/5 shadow-inner">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="w-full py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-16">How It Works</h2>
            <div className="flex flex-col md:flex-row justify-center items-center gap-8 relative">
              
              <div className="glass-card p-8 flex-1 w-full max-w-sm relative z-10">
                 <div className="text-5xl font-black text-blue-900/50 absolute top-4 right-4 z-0">1</div>
                 <h4 className="text-xl font-semibold mb-2 relative z-10">Upload</h4>
                 <p className="text-slate-400 text-sm relative z-10">Upload your latest PDF or Text resume securely.</p>
              </div>

              <div className="hidden md:block w-8 h-1 bg-gradient-to-r from-blue-500/50 to-emerald-500/50"></div>

              <div className="glass-card p-8 flex-1 w-full max-w-sm relative z-10">
                 <div className="text-5xl font-black text-blue-900/50 absolute top-4 right-4 z-0">2</div>
                 <h4 className="text-xl font-semibold mb-2 relative z-10">Analyze</h4>
                 <p className="text-slate-400 text-sm relative z-10">Gemini AI evaluates roles, gaps, and missing skills in seconds.</p>
              </div>

              <div className="hidden md:block w-8 h-1 bg-gradient-to-r from-emerald-500/50 to-blue-500/50"></div>

               <div className="glass-card p-8 flex-1 w-full max-w-sm relative z-10">
                 <div className="text-5xl font-black text-blue-900/50 absolute top-4 right-4 z-0">3</div>
                 <h4 className="text-xl font-semibold mb-2 relative z-10">Chat</h4>
                 <p className="text-slate-400 text-sm relative z-10">Converse contextually with the assistant for tailored advice.</p>
              </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-white/10 py-12 px-4 sm:px-6 text-center mt-auto">
        <div className="flex items-center justify-center gap-2 mb-4">
            <BrainCircuit className="text-emerald-400 opacity-50" size={24} />
            <span className="font-bold text-lg text-slate-500">HireSphere AI</span>
        </div>
        <p className="text-slate-500 text-sm">© {new Date().getFullYear()} HireSphere AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;
