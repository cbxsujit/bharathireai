
import React, { useState } from 'react';
import { AppView, Candidate, AppSettings, InterviewAnalysis } from './types';
import { JobSetup } from './components/JobSetup';
import { InterviewRoom } from './components/InterviewRoom';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { CandidatesList } from './components/CandidatesList';
import { Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { Toast } from './components/ui/Toast';

const MOCK_HISTORY: Candidate[] = [
  {
    id: '101',
    name: 'Sarah Williams',
    email: 'sarah.w@example.com',
    resumeText: '...',
    jobId: 'JOB-ENG-001',
    jobTitle: 'Senior Frontend Engineer',
    matchScore: 85,
    interviewStatus: 'COMPLETED',
    interviewDate: 'Oct 24, 2023, 10:30 AM',
    finalAnalysis: {
      technicalScore: 88,
      softSkillScore: 75,
      bodyLanguageNotes: 'Maintained good eye contact, appeared confident during technical questions.',
      summary: 'Sarah showed exceptional knowledge of React and performance optimization. Slightly nervous at start but recovered well.',
      recommendation: 'HIRE'
    }
  },
  {
    id: '103',
    name: 'Priya Sharma',
    email: 'priya.s@example.com',
    resumeText: '...',
    jobId: 'JOB-HR-001',
    jobTitle: 'HR Manager',
    matchScore: 72,
    interviewStatus: 'PENDING',
    interviewDate: 'Scheduled: Oct 28, 2023'
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HR_DASHBOARD);
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_HISTORY);
  const [currentCandidate, setCurrentCandidate] = useState<Candidate | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [sessionSnapshots, setSessionSnapshots] = useState<string[]>([]);
  const [toast, setToast] = useState<{ msg: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [candidateLanguage, setCandidateLanguage] = useState<string>('English (India)');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [settings, setSettings] = useState<AppSettings>({
    strictness: 'Medium',
    defaultDuration: 30,
    enableVideoAnalysis: true,
    companyName: 'BharatHireAI',
    language: 'English (India)'
  });

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ msg, type });
  };

  const isCandidateView = currentView === AppView.CANDIDATE_LANDING || currentView === AppView.INTERVIEW_SESSION;

  const handleCandidateLinkClick = () => {
    setCurrentView(AppView.CANDIDATE_LANDING);
    setCandidateLanguage(settings.language);
  };

  const handleStartInterview = () => {
    if (currentCandidate) {
        setCurrentCandidate({ ...currentCandidate, interviewLanguage: candidateLanguage });
    }
    setCurrentView(AppView.INTERVIEW_SESSION);
  };

  const handleInterviewComplete = async (finalTranscript: string, snapshots: string[]) => {
    setTranscript(finalTranscript);
    setSessionSnapshots(snapshots);
    
    if (currentCandidate) {
        const completedCandidate: Candidate = {
            ...currentCandidate,
            interviewStatus: 'COMPLETED',
            interviewDate: new Date().toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
            }),
            transcript: finalTranscript,
            snapshots: snapshots
        };
        
        setCandidates(prev => {
            const idx = prev.findIndex(c => c.id === completedCandidate.id);
            if (idx >= 0) {
                const newList = [...prev];
                newList[idx] = completedCandidate;
                return newList;
            }
            return [completedCandidate, ...prev];
        });
        setCurrentCandidate(completedCandidate);
    }
    setCurrentView(AppView.ANALYSIS_REPORT);
  };
  
  const handleSaveAnalysisAndExit = (analysis: InterviewAnalysis) => {
      if (currentCandidate) {
          const updatedCandidate: Candidate = {
              ...currentCandidate,
              finalAnalysis: analysis
          };
          setCandidates(prev => {
              const existingIndex = prev.findIndex(c => c.id === updatedCandidate.id);
              if (existingIndex >= 0) {
                  const newList = [...prev];
                  newList[existingIndex] = updatedCandidate;
                  return newList;
              }
              return [updatedCandidate, ...prev];
          });
          showToast("Analysis Saved Successfully", 'success');
      }
      setCurrentCandidate(null);
      setCurrentView(AppView.CANDIDATE_HISTORY);
  };
  
  const handleJobSetupComplete = (c: Candidate) => {
      setCandidates(prev => [c, ...prev]);
      setCurrentCandidate(c);
      setCurrentView(AppView.HR_DASHBOARD);
      showToast("Candidate Added to Queue", 'success');
  };
  
  const handleAddCandidate = (newCandidate: Candidate) => {
      setCandidates(prev => [newCandidate, ...prev]);
  };

  const handleDeleteCandidate = (id: string) => {
      if (window.confirm("Are you sure you want to delete this candidate?")) {
        setCandidates(prev => prev.filter(c => c.id !== id));
        showToast("Candidate deleted", 'info');
      }
  };

  const renderHRLayout = () => (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        companyName={settings.companyName} 
        isCollapsed={isSidebarCollapsed}
        toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      <div className={`flex-grow transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-72'} p-10 overflow-y-auto print:ml-0 print:p-0 h-screen`}>
        
        {currentView === AppView.HR_DASHBOARD && (
          <div className="max-w-7xl mx-auto space-y-10 animate-fade-in">
             <div className="flex justify-between items-end">
                <div>
                   <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Dashboard</h1>
                   <p className="text-slate-500 mt-2 text-lg">Overview of your recruitment campaigns</p>
                </div>
                <Button onClick={() => setCurrentView(AppView.JOB_SETUP)} className="shadow-xl shadow-rose-200 px-6 py-3 text-base">
                   + Create New Interview
                </Button>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover transition-all">
                   <div className="flex justify-between items-start mb-4">
                       <div className="text-sm text-slate-500 font-bold uppercase tracking-widest">Active Candidates</div>
                       <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                           <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                       </div>
                   </div>
                   <div className="text-5xl font-extrabold text-slate-900 tracking-tight">{candidates.length}</div>
                </div>
                <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover transition-all">
                   <div className="flex justify-between items-start mb-4">
                       <div className="text-sm text-slate-500 font-bold uppercase tracking-widest">Interviews Done</div>
                       <div className="p-2 bg-rose-50 text-brand-red rounded-lg">
                           <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                       </div>
                   </div>
                   <div className="text-5xl font-extrabold text-brand-red">{candidates.filter(c => c.interviewStatus === 'COMPLETED').length}</div>
                </div>
                <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover transition-all">
                   <div className="flex justify-between items-start mb-4">
                       <div className="text-sm text-slate-500 font-bold uppercase tracking-widest">Avg Match Score</div>
                       <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                           <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                       </div>
                   </div>
                   <div className="text-5xl font-extrabold text-slate-900 tracking-tight">76%</div>
                </div>
             </div>

             <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-8">
                <h3 className="font-bold text-xl mb-6 text-slate-800">Pending Actions</h3>
                {currentCandidate && currentCandidate.interviewStatus === 'PENDING' ? (
                    <div className="flex items-center justify-between bg-gradient-to-r from-slate-50 to-white p-6 rounded-xl border border-slate-200">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-xl">
                                {currentCandidate.name.charAt(0)}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900 text-lg">{currentCandidate.name}</p>
                                <p className="text-sm text-slate-500">Ready to start interview for <span className="font-medium text-slate-700">{currentCandidate.jobTitle || 'Role'}</span></p>
                            </div>
                        </div>
                        <Button onClick={handleCandidateLinkClick} className="shadow-lg">
                            Launch Interview Portal
                        </Button>
                    </div>
                ) : (
                    <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <p className="text-slate-400 font-medium">All caught up! No active sessions waiting.</p>
                        <Button variant="ghost" onClick={() => setCurrentView(AppView.CANDIDATE_HISTORY)} className="mt-2 text-brand-red">View History</Button>
                    </div>
                )}
             </div>
          </div>
        )}

        {currentView === AppView.JOB_SETUP && (
          <JobSetup onCandidateReady={handleJobSetupComplete} />
        )}

        {currentView === AppView.CANDIDATE_HISTORY && (
            <CandidatesList 
                candidates={candidates} 
                onAddCandidate={handleAddCandidate}
                onDeleteCandidate={handleDeleteCandidate}
                showToast={showToast}
                onSelectCandidate={(c) => {
                    setCurrentCandidate(c);
                    setTranscript(c.transcript || "");
                    setSessionSnapshots(c.snapshots || []);
                    setCurrentView(AppView.ANALYSIS_REPORT);
                }}
            />
        )}

        {currentView === AppView.SETTINGS && (
           <Settings settings={settings} onSave={(s) => { setSettings(s); showToast("Settings Saved", 'success'); }} />
        )}

        {currentView === AppView.ANALYSIS_REPORT && currentCandidate && (
            <AnalysisDashboard 
                candidateName={currentCandidate.name}
                transcriptSummary={transcript}
                snapshots={sessionSnapshots}
                existingAnalysis={currentCandidate.finalAnalysis}
                onDone={handleSaveAnalysisAndExit}
            />
        )}
      </div>
    </div>
  );

  if (isCandidateView) {
    return (
      <div className="min-h-screen bg-black text-white selection:bg-red-900">
         {/* Candidate Header */}
         <div className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10 px-8 py-5 flex justify-between items-center">
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-brand-red to-rose-700 rounded-lg shadow-[0_0_15px_rgba(225,29,72,0.5)] flex items-center justify-center font-bold text-white text-sm">B</div>
                <span className="font-bold text-lg tracking-tight text-white/90">BharatHire<span className="text-red-500">AI</span></span>
             </div>
             <Button variant="outline" onClick={() => setCurrentView(AppView.HR_DASHBOARD)} className="text-xs border-white/20 text-white/60 hover:text-white hover:border-white hover:bg-white/10">
                Exit Session
             </Button>
         </div>
         
         <div className="pt-24 pb-12 px-4 h-screen flex flex-col items-center justify-center">
             {currentView === AppView.CANDIDATE_LANDING && (
                 <div className="w-full max-w-2xl animate-float">
                     <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-12 rounded-3xl shadow-2xl text-center relative overflow-hidden group">
                        {/* Decorative background glow */}
                        <div className="absolute -top-24 -left-24 w-64 h-64 bg-red-600/20 rounded-full blur-3xl group-hover:bg-red-600/30 transition-all duration-1000"></div>
                        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl"></div>

                        <div className="relative z-10">
                            <div className="w-24 h-24 bg-gradient-to-br from-slate-800 to-black border border-white/10 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl">
                                <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.414.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">Interview Check-In</h1>
                            <p className="text-slate-400 text-lg mb-8 max-w-md mx-auto leading-relaxed">
                                Welcome, <span className="text-white font-semibold">{currentCandidate?.name}</span>. You are about to begin the assessment for <span className="text-white font-semibold">{currentCandidate?.jobTitle}</span>.
                            </p>
                            
                            <div className="max-w-xs mx-auto text-left bg-white/5 p-6 rounded-2xl border border-white/10 mb-8">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Select Language</label>
                                <div className="relative">
                                    <select 
                                        className="w-full p-4 bg-black border border-white/20 rounded-xl text-white focus:ring-2 focus:ring-red-500 outline-none appearance-none cursor-pointer hover:border-white/40 transition-colors"
                                        value={candidateLanguage}
                                        onChange={(e) => setCandidateLanguage(e.target.value)}
                                    >
                                        <option value="English (India)">English (Indian Accent)</option>
                                        <option value="Hindi">Hindi</option>
                                        <option value="Hinglish">Hinglish</option>
                                        <option value="Kannada">Kannada</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                    </div>
                                </div>
                            </div>

                            <Button 
                                onClick={handleStartInterview} 
                                className="w-full text-lg py-5 rounded-xl shadow-[0_0_30px_rgba(225,29,72,0.4)] hover:shadow-[0_0_50px_rgba(225,29,72,0.6)] hover:scale-105 transition-all duration-300 bg-gradient-to-r from-red-600 to-rose-600 border border-white/10"
                            >
                                Start Assessment
                            </Button>
                        </div>
                     </div>
                     <p className="text-slate-600 text-xs text-center mt-8">Powered by BharatHireAI • Secure End-to-End Encryption</p>
                 </div>
             )}
             
             {currentView === AppView.INTERVIEW_SESSION && currentCandidate && (
                <div className="w-full h-full max-w-[1600px] flex flex-col">
                    <InterviewRoom 
                        candidateName={currentCandidate.name} 
                        language={currentCandidate.interviewLanguage || 'English (India)'}
                        settings={settings}
                        onComplete={handleInterviewComplete}
                    />
                </div>
             )}
         </div>
      </div>
    );
  }

  return renderHRLayout();
};

export default App;
