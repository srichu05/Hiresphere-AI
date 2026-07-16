import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, File, AlertCircle, CheckCircle2, FileText, X, BrainCircuit } from 'lucide-react';
import api from '../lib/api';
import Toast from '../components/ui/Toast';

const stageTexts = [
  "Parsing Document...",
  "Extracting Skills & Experience...",
  "Matching Roles & AI Review..."
];

const Upload = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [mode, setMode] = useState('file'); // 'file' or 'text'
  const [textContent, setTextContent] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState(0);
  const [error, setError] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const validTypes = ['application/pdf', 'text/plain'];
    if (!validTypes.includes(selectedFile.type)) {
      return setError('Only PDF and TXT files are supported.');
    }
    if (selectedFile.size > 5 * 1024 * 1024) {
      return setError('File size must be under 5MB.');
    }
    setFile(selectedFile);
    setError(null);
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAnalyze = async () => {
    if (mode === 'file' && !file) return setError('Please select a file to analyze.');
    if (mode === 'text' && !textContent.trim()) return setError('Please enter some text to analyze.');

    setUploading(true);
    setError(null);
    setUploadStage(0);

    // Simulate multi-stage progress for visual feedback
    const stageInterval = setInterval(() => {
      setUploadStage(prev => (prev < 2 ? prev + 1 : prev));
    }, 1500);

    try {
      const formData = new FormData();
      if (mode === 'file') {
        formData.append('file', file);
      } else {
        // Conver text to file object to send
        const textBlob = new Blob([textContent], { type: 'text/plain' });
        formData.append('file', textBlob, 'pasted_resume.txt');
      }

      const response = await api.post('/api/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      clearInterval(stageInterval);
      navigate(`/analysis/${response.data.analysis_id}`);
    } catch (err) {
      clearInterval(stageInterval);
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to analyze resume. Make sure the backend is running.');
      setUploading(false);
    }
  };

  return (
    <div className="flex-grow max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 flex flex-col">
      {error && <Toast message={error} type="error" onClose={() => setError(null)} />}

      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">Upload Your Resume</h1>
        <p className="text-slate-400 max-w-xl mx-auto">
          We use Google Gemini AI to analyze your skills, recommend matching job roles, and identify knowledge gaps.
        </p>
      </div>

      <div className="glass-card flex flex-col p-2 sm:p-8 relative overflow-hidden">
        
        {uploading && (
          <div className="absolute inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
             <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-400" size={32} />
             </div>
             <h3 className="text-2xl font-bold text-white mb-2 animate-pulse">{stageTexts[uploadStage]}</h3>
             <p className="text-slate-400">This usually takes about 5-10 seconds.</p>
          </div>
        )}

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
           <div className="bg-slate-800/80 p-1 rounded-xl flex items-center border border-white/5">
             <button 
               onClick={() => setMode('file')}
               className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'file' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' : 'text-slate-400 hover:text-white'}`}
             >
               File Upload
             </button>
             <button 
               onClick={() => setMode('text')}
               className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'text' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/30' : 'text-slate-400 hover:text-white'}`}
             >
               Paste Text
             </button>
           </div>
        </div>

        {mode === 'file' ? (
          <div 
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            className={`w-full min-h-[300px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-8 transition-all relative
              ${dragActive ? 'border-emerald-500 bg-emerald-900/10' : 'border-slate-600 bg-slate-800/30 hover:bg-slate-800/50 hover:border-slate-500'}`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt"
              onChange={handleChange}
              className="hidden"
            />

            {!file ? (
              <>
                <div className="p-4 bg-slate-800 rounded-full mb-6 shadow-inner ring-1 ring-white/10">
                   <UploadCloud size={48} className={`transition-colors ${dragActive ? 'text-emerald-400' : 'text-blue-400'}`} />
                </div>
                <h3 className="text-xl font-bold mb-2">Drag and drop your resume</h3>
                <p className="text-slate-400 text-center mb-6">Supports PDF and TXT (Max size 5MB)</p>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
                >
                  Browse Files
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center text-center w-full max-w-sm">
                <FileText size={64} className="text-emerald-400 mb-4" />
                <h3 className="text-xl font-semibold mb-1 truncate w-full px-4" title={file.name}>{file.name}</h3>
                <p className="text-slate-400 text-sm mb-6">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                
                <div className="flex gap-4">
                  <button onClick={clearFile} className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors text-sm font-medium">
                    <X size={16} /> Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full">
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Paste your resume text here..."
              className="w-full h-[300px] bg-slate-800/50 border border-slate-600 rounded-xl p-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm leading-relaxed"
            />
          </div>
        )}

        <div className="mt-8 flex justify-end">
           <button
             onClick={handleAnalyze}
             disabled={uploading || (mode === 'file' && !file) || (mode === 'text' && !textContent.trim())}
             className="bg-blue-700 hover:bg-blue-600 disabled:bg-slate-700 disabled:text-slate-500 text-white px-8 py-3.5 rounded-xl font-bold text-lg shadow-lg shadow-blue-900/40 transition-all flex items-center gap-2"
           >
             Analyze Resume
           </button>
        </div>
      </div>
    </div>
  );
};

export default Upload;
