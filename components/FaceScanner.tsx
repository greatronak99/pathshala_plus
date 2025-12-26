
import React, { useRef, useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, Scan, ShieldCheck, Zap, UserCheck, SearchCheck, Maximize2, Camera, LogOut } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Student } from '../types';

interface FaceScannerProps {
  students: Student[];
  onResult: (student: Student) => void;
  onClose: () => void;
}

const FaceScanner: React.FC<FaceScannerProps> = ({ students, onResult, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  const [isInitializing, setIsInitializing] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        setIsInitializing(true);
        setError(null);
        
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'user', 
            width: { ideal: 1280 }, 
            height: { ideal: 720 }
          } 
        });
        
        if (!mounted) {
          mediaStream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = mediaStream;
        
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
            if (videoRef.current) {
              videoRef.current.play().catch(e => console.error("Play error:", e));
              setIsInitializing(false);
            }
          };
        }
      } catch (err) {
        if (mounted) {
          setError("Camera access required. Please check permissions.");
          setIsInitializing(false);
        }
      }
    }

    initialize();

    return () => {
      mounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleClose = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    onClose();
  };

  const captureAndRecognize = async () => {
    if (!videoRef.current || !canvasRef.current || isScanning || isInitializing) return;
    
    setError(null);
    setIsScanning(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const probeBase64Full = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(probeBase64Full);
    
    const probeData = probeBase64Full.split(',')[1];

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const candidates = students.filter(s => s.photo);

      if (candidates.length === 0) {
        throw new Error("No enrollment photos found in registry.");
      }

      const promptParts: any[] = [
        { text: "Compare the 'PROBE' image against these 'REFERENCE' images. Return ONLY the ID (e.g., STU-123) or 'FAIL'." },
        { inlineData: { data: probeData, mimeType: 'image/jpeg' } },
        { text: "PROBE IMAGE ABOVE. Match it to one of these REFERENCE IMAGES:" }
      ];

      candidates.forEach((s) => {
        const refData = s.photo!.split(',')[1];
        promptParts.push({ text: `REFERENCE ID: ${s.id}` });
        promptParts.push({ inlineData: { data: refData, mimeType: 'image/jpeg' } });
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ parts: promptParts }],
        config: { temperature: 0.1 }
      });

      const result = response.text?.trim() || 'FAIL';
      
      if (result === 'FAIL' || result.includes(' ')) {
        throw new Error("Face match not found.");
      } else {
        const found = students.find(s => s.id === result || result.includes(s.id));
        if (found) {
          onResult(found);
        } else {
          throw new Error("Registry mismatch.");
        }
      }
    } catch (err: any) {
      setError(err.message || "Recognition error.");
      setCapturedImage(null);
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl z-[9999] flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-xl max-h-[90vh] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/20 relative flex flex-col animate-in zoom-in-95 duration-500">
        
        {/* Compact Header */}
        <div className="bg-slate-950 px-6 py-5 text-white flex justify-between items-center z-50 shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg border border-white/10">
              <Zap size={20} className="text-white fill-white" />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight">AI Hyper-Scan</h3>
              <p className="text-slate-500 text-[8px] font-black uppercase tracking-[0.3em]">Biometric Registry</p>
            </div>
          </div>
          <button 
            onClick={handleClose} 
            className="p-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl transition-all shadow-xl active:scale-90 flex items-center justify-center"
            title="Cancel & Exit"
          >
            <X size={20} strokeWidth={3} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="relative aspect-video bg-black">
            {capturedImage ? (
              <div className="absolute inset-0">
                 <img src={capturedImage} className="w-full h-full object-cover" alt="Biometric Probe" />
                 <div className="absolute inset-0 bg-indigo-950/20 mix-blend-overlay"></div>
              </div>
            ) : (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                style={{ transform: 'scaleX(-1)' }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${isInitializing ? 'opacity-0' : 'opacity-100'}`}
              />
            )}

            {isInitializing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-3 bg-black z-10">
                <Loader2 className="animate-spin text-indigo-500" size={32} />
                <p className="text-[9px] font-black uppercase tracking-[0.5em] animate-pulse">Initializing Vision...</p>
              </div>
            )}
            
            {!isInitializing && (
              <div className="absolute inset-0 pointer-events-none z-20">
                <div className="absolute top-6 left-6 w-12 h-12 border-t-4 border-l-4 border-indigo-400/50 rounded-tl-2xl"></div>
                <div className="absolute top-6 right-6 w-12 h-12 border-t-4 border-r-4 border-indigo-400/50 rounded-tr-2xl"></div>
                <div className="absolute bottom-6 left-6 w-12 h-12 border-b-4 border-l-4 border-indigo-400/50 rounded-bl-2xl"></div>
                <div className="absolute bottom-6 right-6 w-12 h-12 border-b-4 border-r-4 border-indigo-400/50 rounded-br-2xl"></div>
                
                {isScanning && (
                  <div className="absolute left-0 right-0 h-1 bg-indigo-500 shadow-[0_0_50px_rgba(99,102,241,1)] animate-[scanLine_1.5s_infinite]"></div>
                )}
              </div>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-slate-950/90 backdrop-blur-md rounded-full border border-white/10 z-30 shadow-2xl">
              {isScanning ? (
                <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                  <UserCheck size={12} className="animate-bounce" /> Processing...
                </p>
              ) : (
                <p className="text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                  <Maximize2 size={12} className="text-indigo-400" /> Center Face
                </p>
              )}
            </div>
            
            {isScanning && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex flex-col items-center justify-center z-40">
                <Loader2 className="animate-spin text-white mb-2" size={32} />
                <p className="text-[10px] font-black text-white uppercase tracking-widest">Identifying Student...</p>
              </div>
            )}
          </div>

          <div className="p-8 space-y-6">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-rose-600 animate-in slide-in-from-top-4">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-[10px] font-black uppercase tracking-widest mb-1">Scan Failed</p>
                  <p className="text-[10px] font-bold opacity-80">{error}</p>
                </div>
                <button onClick={() => {setCapturedImage(null); setError(null);}} className="text-[10px] font-black uppercase underline tracking-widest">Retry</button>
              </div>
            )}

            <div className="flex flex-col gap-4">
               <button 
                 onClick={captureAndRecognize}
                 disabled={isInitializing || isScanning}
                 className="w-full py-5 bg-slate-950 text-white rounded-[1.5rem] text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-black shadow-xl disabled:opacity-40 transition-all active:scale-[0.97] group"
               >
                 {isScanning ? <Loader2 className="animate-spin" size={20} /> : <Scan size={20} />}
                 Start AI Analysis
               </button>
               
               <button 
                 onClick={handleClose}
                 className="w-full py-4 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-[1.5rem] text-[9px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 border border-slate-200"
               >
                 <LogOut size={14} /> Cancel & Return to Dashboard
               </button>
            </div>

            <div className="flex justify-center items-center gap-4 py-2 opacity-50">
              <div className="flex items-center gap-2">
                <Zap size={10} className="text-amber-500 fill-amber-500" />
                <p className="text-[8px] font-black uppercase tracking-widest">Gemini Vision</p>
              </div>
              <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={10} className="text-indigo-500" />
                <p className="text-[8px] font-black uppercase tracking-widest">Secured</p>
              </div>
            </div>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scanLine {
          0% { top: 0%; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}} />
    </div>
  );
};

export default FaceScanner;
