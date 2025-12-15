
import React, { useEffect, useRef, useState, useReducer } from 'react';
import { InterviewState } from '../types';
import { processInterviewTurn, synthesizeSpeech } from '../services/geminiService';
import { arrayBufferToBase64, decodeAudioData } from '../services/audioUtils';

interface InterviewRoomProps {
  candidateName: string;
  language: string;
  onComplete: (transcript: string, snapshots: string[]) => void;
  settings?: any; 
}

// Indian HR Professional Image (Unsplash) - Forced 16:9 Landscape Crop focused on Faces
const AVATAR_POSTER = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?fit=crop&w=1280&h=720&crop=faces&q=80";

// Professional Business Woman (Pixabay) - High Reliability
const AVATAR_VIDEO_PRIMARY = "https://cdn.pixabay.com/video/2020/04/18/36465-414778363_large.mp4";
// Backup
const AVATAR_VIDEO_BACKUP = "https://cdn.pixabay.com/video/2021/08/04/83944-582987132_large.mp4";

// State Machine Definitions
type InterviewAction = 
  | { type: 'START_RECORDING' }
  | { type: 'STOP_RECORDING' }
  | { type: 'START_SPEAKING' }
  | { type: 'FINISH_SPEAKING' }
  | { type: 'ERROR' }
  | { type: 'RESET' };

const interviewReducer = (state: InterviewState, action: InterviewAction): InterviewState => {
  switch (action.type) {
    case 'START_RECORDING':
      if (state === InterviewState.IDLE) return InterviewState.LISTENING;
      return state;
    case 'STOP_RECORDING':
      if (state === InterviewState.LISTENING) return InterviewState.THINKING;
      return state;
    case 'START_SPEAKING':
      return InterviewState.SPEAKING;
    case 'FINISH_SPEAKING':
      return InterviewState.IDLE;
    case 'ERROR':
      return InterviewState.IDLE;
    case 'RESET':
      return InterviewState.IDLE;
    default:
      return state;
  }
};

export const InterviewRoom: React.FC<InterviewRoomProps> = ({ candidateName, language, onComplete, settings }) => {
  const [hasJoined, setHasJoined] = useState(false);
  const [state, dispatch] = useReducer(interviewReducer, InterviewState.IDLE);

  const [history, setHistory] = useState<{ role: string; parts: any[] }[]>([]);
  const [transcript, setTranscript] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [snapshots, setSnapshots] = useState<string[]>([]);
  const [isIntroLoading, setIsIntroLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const avatarVideoRef = useRef<HTMLVideoElement>(null); 
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number>(0);
  const snapshotIntervalRef = useRef<number>(0);
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Initialize Camera for Preview
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera access denied", err);
      }
    };
    startCamera();
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      clearInterval(timerRef.current);
      clearInterval(snapshotIntervalRef.current);
    };
  }, []);

  // Force video muted/play on mount to satisfy autoplay policies
  useEffect(() => {
    if (avatarVideoRef.current) {
      avatarVideoRef.current.defaultMuted = true;
      avatarVideoRef.current.muted = true;
    }
  }, [hasJoined]);

  // Scroll to bottom of transcript on update
  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript]);

  // Timer Effect
  useEffect(() => {
    if (hasJoined) {
        timerRef.current = window.setInterval(() => {
            setElapsed(prev => prev + 1);
        }, 1000);

        snapshotIntervalRef.current = window.setInterval(() => {
            const frame = captureFrame();
            if (frame) {
                setSnapshots(prev => prev.length >= 6 ? prev : [...prev, frame]);
            }
        }, 15000); 
    }
    return () => {
        clearInterval(timerRef.current);
        clearInterval(snapshotIntervalRef.current);
    };
  }, [hasJoined]);

  const handleJoinSession = async () => {
      setIsIntroLoading(true);
      
      // 1. Initialize Audio Context
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
      }
      await audioContextRef.current.resume();

      // 2. Play Avatar Video safely
      if (avatarVideoRef.current) {
          avatarVideoRef.current.muted = true;
          try {
            await avatarVideoRef.current.play();
          } catch (e) {
            console.log("Video autoplay prevented, falling back to interaction requirement.");
          }
      }

      setHasJoined(true);
      setIsIntroLoading(false);

      // 3. Trigger AI Intro
      const introText = `Hello ${candidateName.split(' ')[0]}, I am Aria. Thank you for joining. Could you please introduce yourself?`;
      
      setTranscript(prev => [...prev, `AI: ${introText}`]);
      setHistory(prev => [...prev, { role: 'model', parts: [{ text: introText }] }]);
      
      try {
          // Small delay to ensure UI transition finishes
          await new Promise(r => setTimeout(r, 500));
          const audioData = await synthesizeSpeech(introText);
          if (audioData) await playAudio(audioData);
      } catch (e) { 
          console.error("Intro speech failed", e); 
      }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = () => {
    if (state !== InterviewState.IDLE) return;

    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    
    dispatch({ type: 'START_RECORDING' });

    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (event) => audioChunksRef.current.push(event.data);
      mediaRecorder.onstop = handleRecordingStop;
      mediaRecorder.start();
    }).catch(err => {
      console.error("Mic error", err);
      dispatch({ type: 'ERROR' });
    });
  };

  const stopRecording = () => {
    if (state !== InterviewState.LISTENING) return;
    dispatch({ type: 'STOP_RECORDING' });
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
    }
  };

  const captureFrame = (): string | null => {
    if (!videoRef.current) return null;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoRef.current, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
  };

  const handleRecordingStop = async () => {
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
    const arrayBuffer = await audioBlob.arrayBuffer();
    const base64Audio = arrayBufferToBase64(arrayBuffer);
    const base64Image = captureFrame();

    try {
      const aiResponse = await processInterviewTurn(history, base64Audio, base64Image, language, settings?.strictness);
      const userText = aiResponse.userTranscript || "(Audio Answer)";
      const aiText = aiResponse.text;

      setTranscript(prev => [...prev, `Candidate: ${userText}`, `AI: ${aiText}`]);
      setHistory(prev => [...prev, { role: 'user', parts: [{ text: userText }] }, { role: 'model', parts: [{ text: aiText }] }]);
      
      if (aiResponse.audioData) {
        await playAudio(aiResponse.audioData);
      } else {
        dispatch({ type: 'RESET' });
      }
    } catch (error) {
      dispatch({ type: 'ERROR' });
      alert("Connection error. Please try answering again.");
    }
  };

  const playAudio = async (base64String: string) => {
    dispatch({ type: 'START_SPEAKING' });
    
    try {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        }
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') await ctx.resume();

        const decoded = await decodeAudioData(Uint8Array.from(atob(base64String), c => c.charCodeAt(0)), ctx);
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.connect(ctx.destination);
        source.onended = () => dispatch({ type: 'FINISH_SPEAKING' });
        source.start();
    } catch (e) {
        console.error("Audio Playback Error", e);
        dispatch({ type: 'ERROR' });
    }
  };

  const duration = settings?.defaultDuration ? settings.defaultDuration * 60 : 1800; // default 30m
  const remaining = Math.max(0, duration - elapsed);
  const isOvertime = elapsed > duration;

  if (!hasJoined) {
      return (
          <div className="flex flex-col items-center justify-center h-full bg-slate-900 text-white p-6 animate-fade-in relative overflow-hidden">
               <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-red-600/20 blur-[120px] rounded-full pointer-events-none"></div>
               <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>

               <div className="w-full max-w-lg bg-slate-800/50 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl flex flex-col items-center text-center z-10">
                   <div className="w-20 h-20 bg-gradient-to-br from-brand-red to-rose-600 rounded-2xl flex items-center justify-center shadow-lg mb-6 transform rotate-3">
                       <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.414.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                   </div>
                   
                   <h2 className="text-3xl font-bold mb-2 tracking-tight">System Check</h2>
                   <p className="text-slate-400 mb-8">Ready to start your interview with Aria?</p>

                   <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden border border-white/20 shadow-inner mb-8 relative group">
                       <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                       <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-mono text-green-400 flex items-center gap-2 border border-white/10">
                           <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                           CAMERA ACTIVE
                       </div>
                   </div>

                   <button 
                      onClick={handleJoinSession}
                      disabled={isIntroLoading}
                      className="w-full py-4 bg-white text-slate-900 font-bold rounded-xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-70"
                   >
                      {isIntroLoading ? (
                        <>
                           <svg className="animate-spin h-5 w-5 text-slate-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                           Preparing Session...
                        </>
                      ) : (
                        "Join Interview Now"
                      )}
                   </button>
                   <p className="text-xs text-slate-500 mt-4">By joining, you consent to audio/video recording for assessment.</p>
               </div>
          </div>
      )
  }

  return (
    <div className="flex flex-col h-full bg-black text-white relative overflow-hidden font-sans rounded-none md:rounded-2xl animate-fade-in">
      
      {/* End Interview Button - Fixed Absolute Positioning Top-Right for Safety, Highest Z-Index */}
      <div className="fixed top-6 right-6 z-[70]">
        <button 
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full shadow-[0_0_20px_rgba(220,38,38,0.5)] transition-all hover:scale-105 active:scale-95 border border-red-500/50 backdrop-blur-md"
            onClick={() => onComplete(transcript.join('\n'), snapshots)}
        >
            End Session
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-grow flex h-full">
          
          {/* AI Avatar Stage */}
          <div className="flex-grow relative bg-slate-950 flex items-center justify-center overflow-hidden">
             
             {/* Gradient only at the bottom for text readability, Removed Full Screen Overlay */}
             <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none"></div>

             {/* Avatar Container */}
             <div className={`relative w-full h-full transition-transform duration-700 ${state === InterviewState.SPEAKING ? 'scale-105' : 'scale-100'}`}>
                
                {/* Fallback Image - object-top to show face correctly */}
                <img 
                  src={AVATAR_POSTER} 
                  alt="AI Avatar" 
                  className="absolute inset-0 w-full h-full object-cover object-top opacity-100" 
                />

                {/* Video Layer - Full Opacity to look like Real Video Call */}
                {!videoError && (
                  <video 
                      ref={avatarVideoRef}
                      loop muted playsInline
                      className="absolute inset-0 w-full h-full object-cover object-top opacity-100 z-20"
                      onError={() => {
                          console.log("Video source failed, switching to static avatar.");
                          setVideoError(true);
                      }}
                  >
                    <source src={AVATAR_VIDEO_PRIMARY} type="video/mp4" />
                    <source src={AVATAR_VIDEO_BACKUP} type="video/mp4" />
                  </video>
                )}
             </div>

             {/* Top Status Bar */}
             <div className="absolute top-6 left-6 z-40 flex items-center gap-4">
                <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full shadow-lg">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_red]"></div>
                    <span className="text-xs font-bold tracking-widest uppercase text-red-500">Live Rec</span>
                </div>
                <div className={`font-mono text-sm px-3 py-2 rounded-full border border-white/20 flex items-center gap-2 backdrop-blur-md shadow-lg ${isOvertime ? 'bg-red-900/80 text-red-200' : 'bg-black/40 text-white/90'}`}>
                    {isOvertime ? (
                        <>
                            <span>Overtime</span>
                            <span>+{formatTime(elapsed - duration)}</span>
                        </>
                    ) : (
                        <>
                            <span>Time Remaining</span>
                            <span>{formatTime(remaining)}</span>
                        </>
                    )}
                </div>
             </div>

             {/* Candidate PIP Video - Bottom Right */}
             <div className="absolute bottom-8 right-8 w-48 md:w-64 aspect-video rounded-2xl overflow-hidden border-2 border-white/10 shadow-2xl z-30 bg-black/80 backdrop-blur-sm group hover:scale-105 transition-transform duration-300">
                 <video 
                    ref={videoRef} 
                    autoPlay muted playsInline
                    className="w-full h-full object-cover transform scale-x-[-1] opacity-100" 
                 />
                 <div className="absolute bottom-3 left-3 text-[10px] font-bold tracking-wider text-white bg-black/60 px-2 py-1 rounded backdrop-blur-md border border-white/10">YOU</div>
             </div>

             {/* Interaction Controls - Bottom Center */}
             <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-6 z-40 w-full px-4 pointer-events-none">
                
                {state === InterviewState.SPEAKING && (
                     <div className="flex items-center gap-2 bg-black/80 backdrop-blur-xl px-6 py-3 rounded-full border border-red-500/30 text-white shadow-2xl animate-fade-in">
                         <span className="text-xs font-bold tracking-widest text-red-400 mr-2">ARIA SPEAKING</span>
                         <div className="flex gap-1 h-4 items-center">
                            {[1,2,3,4,5].map(i => (
                                <div key={i} className="w-1 bg-gradient-to-t from-red-600 to-rose-400 rounded-full animate-[pulse_0.5s_ease-in-out_infinite]" style={{height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s`}}></div>
                            ))}
                         </div>
                     </div>
                )}

                {state === InterviewState.THINKING && (
                    <div className="bg-white/10 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-full flex gap-3 items-center shadow-2xl animate-fade-in">
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-100"></div>
                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-200"></div>
                        <span className="text-xs text-blue-100 font-medium tracking-wide">Processing Response...</span>
                    </div>
                )}

                {/* Main Action Button */}
                <div className="pointer-events-auto transform transition-all duration-300 hover:scale-105">
                    {state === InterviewState.IDLE ? (
                        <button 
                            onClick={startRecording}
                            className="group relative flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-[0_0_40px_rgba(255,255,255,0.4)] transition-all hover:shadow-[0_0_60px_rgba(255,255,255,0.6)]"
                        >
                             <div className="absolute inset-0 rounded-full border-2 border-transparent group-hover:border-red-200 animate-ping opacity-20"></div>
                             <svg className="w-8 h-8 text-brand-red" fill="currentColor" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>
                             <span className="absolute top-full mt-4 text-white/90 text-xs font-bold tracking-widest uppercase bg-black/60 px-3 py-1 rounded-full backdrop-blur-md whitespace-nowrap border border-white/10">Tap to Answer</span>
                        </button>
                    ) : state === InterviewState.LISTENING ? (
                        <button 
                            onClick={stopRecording}
                            className="w-20 h-20 rounded-full bg-red-600 flex items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.6)] animate-pulse border-4 border-red-400 transition-all hover:bg-red-700"
                        >
                            <div className="w-8 h-8 bg-white rounded-md shadow-sm"></div>
                        </button>
                    ) : null}
                </div>
             </div>
          </div>

          {/* Glass Transcript Panel */}
          {/* Changed visibility to lg:flex (1024px+) to allow laptops to see it. */}
          <div className="hidden lg:flex w-[350px] xl:w-[400px] bg-slate-950 border-l border-white/10 flex-col z-20 shadow-2xl transition-all duration-300">
              <div className="p-6 border-b border-white/10 bg-white/5 flex justify-between items-center h-20">
                  <h3 className="text-white font-bold flex items-center gap-3 text-lg tracking-tight">
                     <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_lime]"></span>
                     Live Transcript
                  </h3>
              </div>
              <div className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-hide bg-slate-900/50">
                  {transcript.map((line, i) => {
                      const isAI = line.startsWith('AI:');
                      return (
                        <div key={i} className={`flex flex-col animate-slide-up ${isAI ? 'items-start' : 'items-end'}`}>
                            <div className={`p-4 rounded-2xl max-w-[85%] text-sm leading-relaxed shadow-lg border relative ${
                                isAI 
                                ? 'bg-slate-800 border-slate-700 text-slate-200 rounded-tl-none' 
                                : 'bg-rose-900/40 border-rose-500/30 text-white rounded-tr-none'
                            }`}>
                                {line.replace(/^(AI:|Candidate:)/, '').trim()}
                            </div>
                            <span className={`text-[10px] uppercase tracking-wider mt-2 px-1 font-bold ${isAI ? 'text-slate-500' : 'text-rose-400'}`}>
                                {isAI ? 'Aria • AI Recruiter' : 'You'}
                            </span>
                        </div>
                      )
                  })}
                  <div ref={transcriptEndRef} />
              </div>
          </div>
      </div>
    </div>
  );
};
