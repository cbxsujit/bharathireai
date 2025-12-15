
import React, { useEffect } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { AppSettings } from '../types';

interface SettingsProps {
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

export const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
  const [localSettings, setLocalSettings] = React.useState<AppSettings>(settings);

  // Sync with parent state if it changes
  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleChange = (key: keyof AppSettings, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h2 className="text-3xl font-bold text-slate-900 mb-8">System Configuration</h2>
      
      <div className="grid grid-cols-1 gap-6">
        <Card className="border-t-4 border-t-brand-red">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-brand-red" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            AI Interview Parameters
          </h3>
          
          <div className="space-y-8">
            {/* New Interviewer Voice Section */}
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
               <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                  Interviewer Voice & Persona
               </h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Regional Accent / Language</label>
                    <div className="relative">
                      <select 
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none appearance-none bg-white font-medium text-slate-700"
                        value={localSettings.language}
                        onChange={(e) => handleChange('language', e.target.value)}
                      >
                        <option value="English (India)">English (Indian Accent - Default)</option>
                        <option value="Hindi">Hindi (Corporate Formal)</option>
                        <option value="Hinglish">Hinglish (Conversational)</option>
                        <option value="Kannada">Kannada (Regional Accent)</option>
                        <option value="Tamil">Tamil (Regional Accent)</option>
                        <option value="Telugu">Telugu (Regional Accent)</option>
                        <option value="English (US)">English (US Standard)</option>
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Defines the phrasing, idioms, and accent style of the AI interviewer.</p>
                  </div>
               </div>
            </div>

            <hr className="border-slate-100" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">AI Strictness Level</label>
                <div className="relative">
                  <select 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none appearance-none bg-white"
                    value={localSettings.strictness}
                    onChange={(e) => handleChange('strictness', e.target.value)}
                  >
                    <option value="Low">Low - Friendly & Casual</option>
                    <option value="Medium">Medium - Professional & Balanced</option>
                    <option value="High">High - Rigorous & Technical</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Default Interview Duration</label>
                <div className="relative">
                  <select 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none appearance-none bg-white"
                    value={localSettings.defaultDuration}
                    onChange={(e) => handleChange('defaultDuration', parseInt(e.target.value))}
                  >
                    <option value={15}>15 Minutes</option>
                    <option value={30}>30 Minutes</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes</option>
                    <option value={90}>90 Minutes</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">Target duration for the interview timer.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white border border-slate-200 p-4 rounded-lg">
                <input 
                  type="checkbox" 
                  id="videoAnalysis"
                  className="w-5 h-5 text-brand-red rounded focus:ring-brand-red cursor-pointer"
                  checked={localSettings.enableVideoAnalysis}
                  onChange={(e) => handleChange('enableVideoAnalysis', e.target.checked)}
                />
                <div className="flex flex-col">
                  <label htmlFor="videoAnalysis" className="text-gray-900 font-medium cursor-pointer">Enable Real-time Body Language Analysis</label>
                  <span className="text-xs text-gray-500">Analyzes video frames for eye contact and stress indicators.</span>
                </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-xl font-bold mb-4">Organization Details</h3>
          <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name</label>
              <input 
                type="text"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red outline-none"
                value={localSettings.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
              />
          </div>
        </Card>

        <div className="flex justify-end pt-4">
           <Button onClick={() => onSave(localSettings)} className="w-full md:w-auto shadow-lg shadow-rose-200">
             Save Configuration
           </Button>
        </div>
      </div>
    </div>
  );
};
