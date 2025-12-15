
import React, { useState, useMemo } from 'react';
import { Candidate } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';

interface CandidatesListProps {
  candidates: Candidate[];
  onSelectCandidate: (candidate: Candidate) => void;
  onAddCandidate: (candidate: Candidate) => void;
  onDeleteCandidate: (id: string) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const CandidatesList: React.FC<CandidatesListProps> = ({ candidates, onSelectCandidate, onAddCandidate, onDeleteCandidate, showToast }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCandidateName, setNewCandidateName] = useState("");
  const [newCandidateEmail, setNewCandidateEmail] = useState("");
  const [newCandidateRole, setNewCandidateRole] = useState("Software Engineer");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'COMPLETED' | 'PENDING' | 'SCHEDULED'>('ALL');

  const filteredCandidates = useMemo(() => {
    return candidates.filter(c => {
      const matchesSearch = 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.jobTitle && c.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'ALL' || c.interviewStatus === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [candidates, searchTerm, statusFilter]);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'COMPLETED': return <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wide bg-blue-50 text-blue-600 border border-blue-100">COMPLETED</span>;
      case 'PENDING': return <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wide bg-amber-50 text-amber-600 border border-amber-100">PENDING</span>;
      case 'SCHEDULED': return <span className="px-3 py-1 rounded-full text-xs font-bold tracking-wide bg-purple-50 text-purple-600 border border-purple-100">SCHEDULED</span>;
      default: return null;
    }
  };

  const handleManualAdd = () => {
    if (!newCandidateName || !newCandidateEmail) return;
    const newCandidate: Candidate = {
        id: Date.now().toString(),
        name: newCandidateName,
        email: newCandidateEmail,
        jobTitle: newCandidateRole,
        jobId: `JOB-MANUAL-${Math.floor(Math.random()*100)}`,
        resumeText: "Manual Entry",
        interviewStatus: 'PENDING',
        interviewDate: 'Not Scheduled'
    };
    onAddCandidate(newCandidate);
    setShowAddModal(false);
    setNewCandidateName("");
    setNewCandidateEmail("");
    showToast(`Candidate ${newCandidateName} added`, 'success');
  };

  const copyLink = (e: React.MouseEvent, id: string) => {
      e.stopPropagation(); e.preventDefault();
      navigator.clipboard.writeText(`${window.location.origin}/interview/${id}`);
      showToast("Link copied", 'info');
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
      e.nativeEvent.stopImmediatePropagation(); e.stopPropagation(); e.preventDefault();
      onDeleteCandidate(id);
  };

  const handleRowClick = (e: React.MouseEvent, candidate: Candidate) => {
      const target = e.target as HTMLElement;
      if (target.closest('button') || target.tagName.toLowerCase() === 'button') return;
      if (candidate.interviewStatus === 'COMPLETED') onSelectCandidate(candidate);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in relative">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Candidates</h2>
          <p className="text-slate-500 mt-2">Manage and track interview progress.</p>
        </div>
        <Button onClick={() => setShowAddModal(true)} className="shadow-lg shadow-rose-100">
            + Add Candidate
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
         <div className="relative flex-grow">
            <input 
              type="text" 
              placeholder="Search by Name, Email or Role..." 
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none shadow-sm transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="w-5 h-5 text-slate-400 absolute left-4 top-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
         </div>
         <div className="md:w-64 relative">
            <select 
              className="w-full py-3.5 px-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 outline-none shadow-sm appearance-none cursor-pointer text-sm font-medium text-slate-700"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
               <option value="ALL">All Statuses</option>
               <option value="COMPLETED">Completed</option>
               <option value="PENDING">Pending</option>
               <option value="SCHEDULED">Scheduled</option>
            </select>
            <div className="absolute right-4 top-4 pointer-events-none text-slate-500">
                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Candidate</th>
                <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Role</th>
                <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Resume Match</th>
                <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
                <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Rating</th>
                <th className="p-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCandidates.map((candidate) => {
                   const finalScore = candidate.finalAnalysis ? Math.round((candidate.finalAnalysis.technicalScore + candidate.finalAnalysis.softSkillScore) / 2) : 0;
                   return (
                    <tr key={candidate.id} className="hover:bg-slate-50/80 transition-colors group cursor-pointer" onClick={(e) => handleRowClick(e, candidate)}>
                      <td className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-200 text-slate-600 flex items-center justify-center font-bold text-sm shadow-sm">
                            {candidate.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{candidate.name}</div>
                            <div className="text-xs text-slate-500">{candidate.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="text-sm font-semibold text-slate-700">{candidate.jobTitle || 'HR Manager'}</div>
                        <div className="text-xs text-slate-400 font-mono mt-0.5">{candidate.jobId}</div>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                           <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden">
                              <div className="bg-slate-800 h-full rounded-full transition-all duration-500" style={{ width: `${candidate.matchScore || 0}%` }}></div>
                           </div>
                           <span className="text-xs font-bold text-slate-700">{candidate.matchScore || 0}%</span>
                        </div>
                      </td>
                      <td className="p-6">
                        {getStatusBadge(candidate.interviewStatus)}
                        {candidate.interviewDate && <div className="text-[10px] text-slate-400 mt-1.5 font-medium">{candidate.interviewDate}</div>}
                      </td>
                      <td className="p-6">
                        {candidate.finalAnalysis ? (
                          <div className={`text-sm font-bold ${finalScore >= 80 ? 'text-green-600' : finalScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {finalScore}/100
                          </div>
                        ) : <span className="text-slate-300">-</span>}
                      </td>
                      <td className="p-6 text-right">
                        <div className="flex justify-end gap-2 items-center opacity-80 group-hover:opacity-100 transition-opacity">
                        {candidate.interviewStatus === 'COMPLETED' ? (
                          <Button variant="outline" className="text-xs py-2 px-4 h-9" onClick={(e) => { e.stopPropagation(); onSelectCandidate(candidate); }}>View Report</Button>
                        ) : (
                          <>
                           <Button variant="ghost" className="h-9 w-9 p-0 rounded-full" onClick={(e) => {e.stopPropagation(); showToast(`Invite sent to ${candidate.email}`, 'success')}}>
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                           </Button>
                           <Button variant="outline" className="text-xs py-2 px-3 h-9 border-slate-200" onClick={(e) => copyLink(e, candidate.id)}>Link</Button>
                          </>
                        )}
                        <button onClick={(e) => handleDelete(e, candidate.id)} className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all ml-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                        </div>
                      </td>
                    </tr>
                   )
                })}
            </tbody>
          </table>
      </div>

      {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in p-4">
              <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md border border-slate-100">
                  <h3 className="text-2xl font-bold mb-6 text-slate-900">Add Candidate</h3>
                  <div className="space-y-5">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Full Name</label>
                          <input type="text" className="w-full border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-slate-900 outline-none" value={newCandidateName} onChange={e => setNewCandidateName(e.target.value)} placeholder="e.g. John Doe" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Email Address</label>
                          <input type="email" className="w-full border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-slate-900 outline-none" value={newCandidateEmail} onChange={e => setNewCandidateEmail(e.target.value)} placeholder="e.g. john@example.com" />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">Role</label>
                          <select className="w-full border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-slate-900 outline-none" value={newCandidateRole} onChange={e => setNewCandidateRole(e.target.value)}>
                              <option>Software Engineer</option><option>Product Manager</option><option>HR Manager</option><option>Sales Executive</option>
                          </select>
                      </div>
                  </div>
                  <div className="flex justify-end gap-3 mt-8">
                      <Button variant="ghost" onClick={() => setShowAddModal(false)}>Cancel</Button>
                      <Button onClick={handleManualAdd} className="shadow-lg shadow-rose-200">Add to List</Button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
