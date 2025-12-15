
import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { analyzeResumeMatch } from '../services/geminiService';
import { Candidate, ResumeAnalysisResult } from '../types';

interface JobSetupProps {
  onCandidateReady: (candidate: Candidate) => void;
}

type InputMode = 'PASTE' | 'UPLOAD';

const SAMPLE_JOB_DESC = `Human Resource Manager
Location: Bangalore, India

Responsibilities:
- Oversee the full recruitment lifecycle and lead talent acquisition strategies for technical and non-technical roles.
- Manage employee relations, grievances, and disciplinary actions in strict compliance with Indian Labor Laws.
- Administer performance management systems and drive employee engagement initiatives to improve retention.
- Handle payroll processing oversight and ensure statutory compliance (PF, ESIC, Gratuity, PT).
- Utilize HRIS tools like Workday specifically for data management and reporting.

Requirements:
- MBA in Human Resources or related field.
- 6+ years of progressive HR experience in the IT/ITES sector.
- Deep understanding of Indian labor legislation and statutory requirements.
- Excellent communication and conflict resolution skills.
- Experience with Workday is mandatory.
- Proven leadership skills to manage a team of 3-4 HR executives.`;

const SAMPLE_RESUME = `Priya Sharma
HR Professional
Pune, Maharashtra, India

Summary:
Dedicated HR professional with 5 years of experience in managing HR operations, recruitment, and employee engagement. Proven track record of improving retention rates and streamlining onboarding processes in fast-paced environments.

Experience:
Senior HR Executive | Infosys Ltd, Pune
2021 - Present
- Managed end-to-end recruitment for mid-level technical roles, reducing time-to-hire by 15%.
- Conducted quarterly employee engagement activities and town halls to boost morale.
- Assisted in the implementation of annual performance appraisal cycles for a BU of 500+ employees.
- Handled statutory compliance reports and documentation for audits.

HR Generalist | Tech Mahindra, Pune
2019 - 2021
- Coordinated onboarding and induction programs for over 200 new hires.
- Resolved employee grievances and maintained harmonious relations.
- Managed attendance and leave records using SAP HR.
- Supported payroll team with input validation.

Education:
MBA in HR | Symbiosis Institute of Business Management
2017 - 2019

Skills:
- Talent Acquisition & Sourcing
- Employee Relations
- Performance Management
- MS Office (Excel, PowerPoint)
- SAP HR (Proficient)
- Basic knowledge of Labor Laws`;

export const JobSetup: React.FC<JobSetupProps> = ({ onCandidateReady }) => {
  const [jobDescMode, setJobDescMode] = useState<InputMode>('PASTE');
  const [jobDesc, setJobDesc] = useState("");
  const [jobFileName, setJobFileName] = useState("");

  const [resumeMode, setResumeMode] = useState<InputMode>('PASTE');
  const [resumeText, setResumeText] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);

  const handleJobFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setJobFileName(file.name);
      setJobDesc(`(Extracted from ${file.name})\n\nSenior Backend Engineer\nResponsibilities:\n- Design scalable APIs.\n- Manage database migrations.`);
    }
  };

  const handleResumeFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFileName(file.name);
      setResumeText(`(Extracted from ${file.name})\n\nCandidate Name: John Doe\nExperience:\n- 6 years working with React, Redux, and Node.js.\n- Built several AI-powered dashboards.\n- Excellent team player.`);
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText || !jobDesc) return;
    setIsAnalyzing(true);
    const analysis = await analyzeResumeMatch(resumeText, jobDesc);
    setResult(analysis);
    setIsAnalyzing(false);
  };

  const handleProceed = () => {
    const newCandidate: Candidate = {
      id: Date.now().toString(),
      name: "Priya Sharma", 
      email: "priya.sharma@example.com",
      resumeText: resumeText,
      jobId: "JOB-HR-001",
      matchScore: result?.overallScore,
      matchReasoning: result?.strengths,
      detailedAnalysis: result || undefined,
      interviewStatus: 'PENDING'
    };
    onCandidateReady(newCandidate);
  };

  const TabButton = ({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) => (
      <button
        onClick={onClick}
        className={`flex-1 py-3 text-sm font-semibold transition-all duration-300 relative ${
            active ? 'text-brand-red' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        {label}
        {active && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-brand-red rounded-t-full shadow-glow"></div>}
      </button>
  );

  const ProgressRing = ({ score, color = 'red', size = 'lg', textColor }: { score: number, color?: 'red' | 'green' | 'blue', size?: 'sm' | 'lg', textColor?: string }) => {
    const radius = size === 'lg' ? 40 : 24;
    const stroke = size === 'lg' ? 8 : 5;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (score / 100) * circumference;
    
    const colors = {
      red: 'text-brand-red',
      green: 'text-green-500',
      blue: 'text-blue-500'
    };

    // Default text color based on size context if not provided, but usually we want black for small and white for large (based on card bg)
    // Actually simpler to just pass it in.
    const finalTextColor = textColor || 'text-slate-800';

    return (
      <div className={`relative flex items-center justify-center ${size === 'lg' ? 'w-32 h-32' : 'w-16 h-16'}`}>
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90">
          <circle
            stroke={size === 'lg' ? 'rgba(255,255,255,0.1)' : '#e2e8f0'}
            strokeWidth={stroke}
            fill="transparent"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            className={`${colors[color]} transition-all duration-1000 ease-out`}
            stroke="currentColor"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            fill="transparent"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className={`absolute inset-0 flex items-center justify-center font-bold ${finalTextColor} ${size === 'lg' ? 'text-4xl tracking-tight' : 'text-sm'}`}>
          {score}%
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-20">
      <div className="flex flex-col mb-2">
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Interview Session</h2>
        <p className="text-slate-500 mt-2 text-lg">Define the role requirements and upload candidate details.</p>
      </div>

      {!result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Job Description */}
            <Card className="flex flex-col h-full min-h-[550px] overflow-hidden border-t-4 border-t-slate-800">
            <div className="p-8 pb-0">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg shadow-lg">1</div>
                    <label className="text-xl font-bold text-slate-800">Job Description</label>
                </div>
            </div>
            
            <div className="flex border-b border-slate-100 px-8">
                <TabButton active={jobDescMode === 'PASTE'} onClick={() => setJobDescMode('PASTE')} label="Paste Text" />
                <TabButton active={jobDescMode === 'UPLOAD'} onClick={() => setJobDescMode('UPLOAD')} label="Upload File" />
            </div>

            <div className="flex-grow flex flex-col p-8 bg-slate-50/50">
                {jobDescMode === 'PASTE' ? (
                    <div className="flex flex-col h-full relative">
                        <textarea
                        className="flex-grow w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-transparent outline-none resize-none bg-white text-sm leading-relaxed shadow-inner transition-all"
                        value={jobDesc}
                        onChange={(e) => setJobDesc(e.target.value)}
                        placeholder="Paste Job Description here..."
                        />
                        <button 
                        onClick={() => setJobDesc(SAMPLE_JOB_DESC)}
                        className="absolute bottom-4 right-4 text-xs font-bold text-slate-600 hover:text-white bg-slate-100 hover:bg-slate-800 px-4 py-2 rounded-lg transition-all border border-slate-200 hover:border-slate-800"
                        >
                        Fill Sample Data
                        </button>
                    </div>
                ) : (
                    <div className="flex-grow flex flex-col gap-4">
                        {!jobFileName ? (
                            <div className="flex-1 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-8 bg-white hover:bg-slate-50 transition-all cursor-pointer relative group hover:border-slate-500">
                                <input 
                                type="file" 
                                accept=".pdf,.doc,.docx,.txt"
                                onChange={handleJobFileUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <p className="text-slate-700 font-semibold text-base">Click to Upload JD</p>
                                <p className="text-xs text-slate-400 mt-1">PDF, DOCX, TXT</p>
                            </div>
                        ) : (
                            <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                    </div>
                                    <span className="font-medium text-slate-900 text-sm truncate max-w-[200px]">{jobFileName}</span>
                                </div>
                                <button onClick={() => { setJobFileName(""); setJobDesc(""); }} className="text-slate-400 hover:text-red-500 text-sm font-medium transition-colors">Remove</button>
                            </div>
                        )}
                        <div className="mt-2 flex-grow flex flex-col">
                            <label className="text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">Preview Text</label>
                            <textarea
                                className="flex-grow w-full p-4 border border-slate-200 rounded-xl text-sm text-slate-600 bg-white resize-none shadow-sm"
                                value={jobDesc}
                                onChange={(e) => setJobDesc(e.target.value)}
                            />
                        </div>
                    </div>
                )}
            </div>
            </Card>

            {/* Resume Upload */}
            <Card className="flex flex-col h-full min-h-[550px] overflow-hidden border-t-4 border-t-brand-red">
            <div className="p-8 pb-0">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-brand-red text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-rose-200">2</div>
                    <label className="text-xl font-bold text-slate-800">Candidate Resume</label>
                </div>
            </div>
            
            <div className="flex border-b border-slate-100 px-8">
                <TabButton active={resumeMode === 'UPLOAD'} onClick={() => setResumeMode('UPLOAD')} label="Upload File" />
                <TabButton active={resumeMode === 'PASTE'} onClick={() => setResumeMode('PASTE')} label="Paste Text" />
            </div>
            
            <div className="flex-grow flex flex-col p-8 bg-slate-50/50">
                {resumeMode === 'UPLOAD' ? (
                    <div className="flex-grow flex flex-col gap-4">
                        {!resumeFileName ? (
                        <div className="flex-1 border-2 border-dashed border-red-200 rounded-2xl flex flex-col items-center justify-center p-8 bg-red-50/20 hover:bg-red-50/50 hover:border-brand-red transition-all cursor-pointer relative group">
                            <input 
                            type="file" 
                            accept=".pdf,.doc,.docx,.txt"
                            onChange={handleResumeFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <svg className="w-8 h-8 text-brand-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                            </div>
                            <p className="text-slate-700 font-semibold text-base group-hover:text-brand-red transition-colors">Drag & Drop Resume</p>
                            <p className="text-xs text-slate-400 mt-1">PDF, DOCX, TXT</p>
                        </div>
                        ) : (
                        <div className="bg-white border border-green-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
                            <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                            </div>
                            <div>
                                <p className="font-bold text-slate-800 text-sm">{resumeFileName}</p>
                                <p className="text-xs text-green-600 font-medium">Ready for analysis</p>
                            </div>
                            </div>
                            <button onClick={() => { setResumeFileName(""); setResumeText(""); }} className="text-slate-400 hover:text-red-500 text-sm font-medium transition-colors">Remove</button>
                        </div>
                        )}
                        
                        <div className="mt-2 flex-grow flex flex-col">
                            <label className="text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">Parsed Content</label>
                            <textarea
                                className="flex-grow w-full p-4 border border-slate-200 rounded-xl text-sm text-slate-600 bg-white resize-none shadow-sm"
                                value={resumeText}
                                onChange={(e) => setResumeText(e.target.value)}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col h-full relative">
                        <textarea
                            className="flex-grow w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none resize-none bg-white text-sm leading-relaxed shadow-inner transition-all"
                            value={resumeText}
                            onChange={(e) => setResumeText(e.target.value)}
                            placeholder="Paste Resume Content here..."
                        />
                        <button 
                        onClick={() => setResumeText(SAMPLE_RESUME)}
                        className="absolute bottom-4 right-4 text-xs font-bold text-brand-red hover:text-white bg-red-50 hover:bg-brand-red px-4 py-2 rounded-lg transition-all border border-red-100 hover:border-brand-red"
                        >
                        Fill Sample Data
                        </button>
                    </div>
                )}
            </div>
            </Card>
        </div>
      )}

      {/* RESULT SECTION */}
      {result && (
        <div className="animate-slide-up space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-900">Efficiency Analysis Result</h3>
                <div className="flex gap-4">
                    <Button variant="outline" onClick={() => setResult(null)}>New Analysis</Button>
                    <Button onClick={handleProceed} className="px-8 shadow-xl shadow-rose-500/20">Send Interview Invite</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Overall Score Card */}
                <Card className="col-span-1 lg:col-span-1 p-6 flex flex-col items-center justify-center bg-slate-900 text-white border-none shadow-xl">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">Overall Match</h4>
                    <ProgressRing 
                        score={result.overallScore} 
                        size="lg" 
                        color={result.overallScore > 75 ? 'green' : result.overallScore > 50 ? 'blue' : 'red'} 
                        textColor="text-white"
                    />
                    <p className={`text-center font-bold mt-6 ${result.overallScore > 75 ? 'text-green-400 text-2xl' : result.overallScore > 50 ? 'text-blue-400 text-2xl' : 'text-red-500 text-3xl uppercase tracking-widest'}`}>
                        {result.overallScore > 75 ? "Strong Candidate" : result.overallScore > 50 ? "Potential Fit" : "Low Match"}
                    </p>
                </Card>

                {/* Sub Scores */}
                <div className="col-span-1 lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-5 flex flex-col items-center justify-between hover:-translate-y-1">
                        <div className="flex items-center justify-between w-full mb-3">
                            <span className="font-bold text-slate-700">Skills</span>
                            <ProgressRing score={result.skillsMatch.score} size="sm" color="blue" />
                        </div>
                        <p className="text-xs text-slate-500 text-center leading-relaxed">{result.skillsMatch.analysis}</p>
                    </Card>
                    <Card className="p-5 flex flex-col items-center justify-between hover:-translate-y-1">
                        <div className="flex items-center justify-between w-full mb-3">
                            <span className="font-bold text-slate-700">Experience</span>
                            <ProgressRing score={result.experienceMatch.score} size="sm" color="green" />
                        </div>
                        <p className="text-xs text-slate-500 text-center leading-relaxed">{result.experienceMatch.analysis}</p>
                    </Card>
                    <Card className="p-5 flex flex-col items-center justify-between hover:-translate-y-1">
                        <div className="flex items-center justify-between w-full mb-3">
                            <span className="font-bold text-slate-700">Education</span>
                            <ProgressRing score={result.educationMatch.score} size="sm" color="red" />
                        </div>
                        <p className="text-xs text-slate-500 text-center leading-relaxed">{result.educationMatch.analysis}</p>
                    </Card>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6">
                    <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span> Key Strengths
                    </h4>
                    <ul className="space-y-3">
                        {result.strengths.map((s, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                                <div className="mt-0.5 min-w-[16px]">
                                    <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                </div>
                                {s}
                            </li>
                        ))}
                    </ul>
                </Card>

                <Card className="p-6">
                    <h4 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span> Gaps & Weaknesses
                    </h4>
                    <ul className="space-y-3">
                        {result.gaps.map((g, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                                <div className="mt-0.5 min-w-[16px]">
                                    <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </div>
                                {g}
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            {result.missingKeywords.length > 0 && (
                <Card className="p-6 bg-red-50/50 border-red-100">
                    <h4 className="font-bold text-red-800 mb-3 text-sm uppercase tracking-wide">Missing Critical Keywords</h4>
                    <div className="flex flex-wrap gap-2">
                        {result.missingKeywords.map((k, i) => (
                            <span key={i} className="px-3 py-1 bg-white border border-red-200 text-red-600 rounded-full text-xs font-semibold shadow-sm">
                                {k}
                            </span>
                        ))}
                    </div>
                </Card>
            )}
        </div>
      )}

      {!result && (
        <div className="flex justify-end pt-8 border-t border-slate-200">
            <Button 
                onClick={handleAnalyze} 
                isLoading={isAnalyzing} 
                disabled={!resumeText || !jobDesc}
                className="w-full md:w-auto text-base px-10 py-3.5 shadow-xl shadow-rose-500/20"
            >
                Check Efficiency & Continue
            </Button>
        </div>
      )}
    </div>
  );
};
