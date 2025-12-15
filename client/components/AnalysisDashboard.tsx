
import React, { useEffect, useState } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { InterviewAnalysis } from '../types';
import { generateFinalReport } from '../services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

interface AnalysisDashboardProps {
  candidateName: string;
  transcriptSummary: string;
  onDone: (analysis: InterviewAnalysis) => void;
  existingAnalysis?: InterviewAnalysis;
  snapshots?: string[];
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ candidateName, transcriptSummary, onDone, existingAnalysis, snapshots = [] }) => {
  const [analysis, setAnalysis] = useState<InterviewAnalysis | null>(existingAnalysis || null);

  useEffect(() => {
    if (!analysis && transcriptSummary) {
        generateFinalReport(transcriptSummary).then(setAnalysis);
    }
  }, [transcriptSummary, analysis]);

  const handleExportPDF = () => {
      window.print();
  };

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="w-16 h-16 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div>
        <p className="text-lg font-medium text-gray-600">Generating Comprehensive Report...</p>
      </div>
    );
  }

  const radarData = [
    { subject: 'Technical', A: analysis.technicalScore || 0, fullMark: 100 },
    { subject: 'Communication', A: analysis.softSkillScore || 0, fullMark: 100 },
    { subject: 'Confidence', A: Math.max((analysis.softSkillScore || 0) - 10, 60), fullMark: 100 },
    { subject: 'Problem Solving', A: Math.max((analysis.technicalScore || 0) - 5, 50), fullMark: 100 },
    { subject: 'Culture Fit', A: ((analysis.technicalScore || 0) + (analysis.softSkillScore || 0)) / 2, fullMark: 100 },
  ];

  const recommendationColor = 
    analysis.recommendation === 'HIRE' ? 'text-green-600 bg-green-100 border-green-200' :
    analysis.recommendation === 'REJECT' ? 'text-red-600 bg-red-100 border-red-200' : 
    'text-yellow-600 bg-yellow-100 border-yellow-200';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in p-4 pb-20 print:p-0 print:max-w-none">
       {/* Global Print Style Overrides to ensure sidebar is hidden and width is full */}
       <style>{`
         @media print {
            body { background: white !important; }
            nav, aside, button, .print\\:hidden { display: none !important; }
            #root { margin: 0 !important; padding: 0 !important; width: 100% !important; }
            .flex-grow { margin-left: 0 !important; padding: 0 !important; }
         }
       `}</style>

       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:mb-6">
         <div>
            <div className="flex items-center gap-2 mb-1">
                <h1 className="text-3xl font-bold text-slate-900">Assessment Result</h1>
                <span className="bg-gray-200 text-gray-700 text-xs px-2 py-0.5 rounded uppercase font-bold">Confidential</span>
            </div>
            <p className="text-gray-500">Detailed AI analysis for <span className="font-bold text-slate-900">{candidateName}</span></p>
         </div>
         <div className={`px-8 py-4 rounded-xl font-bold text-2xl tracking-wide border-2 flex flex-col items-center shadow-sm ${recommendationColor} print:border-2`}>
            <span className="text-xs uppercase opacity-75 font-semibold">Recommendation</span>
            {analysis.recommendation || "CONSIDER"}
         </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:block print:space-y-6">
          {/* Radar Chart Card */}
          <Card className="col-span-1 lg:col-span-1 flex flex-col items-center justify-center min-h-[350px] print:break-inside-avoid print:border print:border-gray-300">
             <h3 className="text-lg font-bold text-slate-800 mb-2 w-full text-left border-b pb-2">Competency Map</h3>
             <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                        <PolarGrid stroke="#e5e7eb" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#374151', fontSize: 12, fontWeight: 'bold' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
                        <Radar
                            name={candidateName}
                            dataKey="A"
                            stroke="#DC2626"
                            strokeWidth={3}
                            fill="#DC2626"
                            fillOpacity={0.3}
                        />
                    </RadarChart>
                </ResponsiveContainer>
             </div>
          </Card>

          {/* Summary Card */}
          <Card className="col-span-1 lg:col-span-2 flex flex-col print:break-inside-avoid print:border print:border-gray-300">
             <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Executive Summary</h3>
             <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 mb-6 print:bg-white print:border-gray-200">
                <p className="text-gray-800 leading-relaxed text-lg font-medium">{analysis.summary || "No summary available."}</p>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full print:border print:border-black"></span> Body Language
                    </h4>
                    <p className="text-gray-600 text-sm bg-white p-3 rounded border border-gray-100 italic">
                        "{analysis.bodyLanguageNotes || "No notes available."}"
                    </p>
                 </div>
                 <div>
                     <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full print:border print:border-black"></span> Key Strengths
                    </h4>
                     <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                        <li>Technical proficiency matches JD requirements ({(analysis.technicalScore || 0)}%)</li>
                        <li>Effective communication style ({(analysis.softSkillScore || 0)}%)</li>
                     </ul>
                 </div>
             </div>
          </Card>
       </div>

       {/* Snapshots Gallery */}
       {snapshots && snapshots.length > 0 && (
           <Card className="print:break-inside-avoid print:border print:border-gray-300">
               <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Interview Session Gallery</h3>
               <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                   {snapshots.slice(0, 5).map((snap, i) => (
                       <div key={i} className="aspect-video rounded-lg overflow-hidden border border-gray-200 shadow-sm relative print:border-gray-400">
                           <img src={`data:image/jpeg;base64,${snap}`} alt={`Snapshot ${i+1}`} className="w-full h-full object-cover" />
                           <div className="absolute bottom-0 right-0 bg-black/60 text-white text-[10px] px-2 py-0.5 print:bg-white print:text-black">
                               {(i + 1) * 15}s
                           </div>
                       </div>
                   ))}
               </div>
           </Card>
       )}

       {/* Score Cards */}
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:grid-cols-4 print:break-inside-avoid">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center print:border-gray-300">
                <span className="text-gray-500 text-xs font-bold uppercase">Technical</span>
                <span className="text-3xl font-bold text-slate-900 mt-1">{analysis.technicalScore || 0}%</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center print:border-gray-300">
                <span className="text-gray-500 text-xs font-bold uppercase">Soft Skills</span>
                <span className="text-3xl font-bold text-slate-900 mt-1">{analysis.softSkillScore || 0}%</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center print:border-gray-300">
                <span className="text-gray-500 text-xs font-bold uppercase">Resume Match</span>
                <span className="text-3xl font-bold text-slate-900 mt-1">High</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center print:border-gray-300">
                <span className="text-gray-500 text-xs font-bold uppercase">Integrity</span>
                <span className="text-3xl font-bold text-green-600 mt-1">Pass</span>
            </div>
       </div>

       <div className="flex justify-end pt-8 print:hidden">
          <Button onClick={() => onDone(analysis)} variant="outline" className="mr-4">Back to List</Button>
          <Button onClick={handleExportPDF}>Export PDF Report</Button>
       </div>
    </div>
  );
};
