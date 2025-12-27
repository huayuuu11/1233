import React from 'react';
import { Download, PlayCircle, AlertCircle } from 'lucide-react';

interface VideoResultProps {
  videoUrl: string | null;
  isLoading: boolean;
  statusMessage: string;
  error: string | null;
}

export const VideoResult: React.FC<VideoResultProps> = ({ videoUrl, isLoading, statusMessage, error }) => {
  if (error) {
    return (
        <div className="w-full aspect-video bg-red-900/10 border border-red-500/30 rounded-xl flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="text-red-400 mb-3" size={40} />
            <h3 className="text-red-200 font-semibold mb-1">Generation Failed</h3>
            <p className="text-red-300/80 text-sm">{error}</p>
        </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full aspect-video bg-slate-900 rounded-xl border border-slate-700 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Animated background pulse */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/10 to-purple-900/10 animate-pulse"></div>
        
        <div className="z-10 flex flex-col items-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-6"></div>
            <h3 className="text-xl font-medium text-white mb-2">Generating Video</h3>
            <p className="text-blue-300/80 animate-pulse text-sm px-4 text-center">{statusMessage}</p>
        </div>
      </div>
    );
  }

  if (videoUrl) {
    return (
      <div className="flex flex-col gap-4 animate-fade-in">
        <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-slate-700 relative group">
          <video 
            src={videoUrl} 
            controls 
            autoPlay 
            loop 
            className="w-full h-full object-contain"
          />
        </div>
        <div className="flex justify-end">
          <a 
            href={videoUrl} 
            download="generated_sketch_video.mp4"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors font-medium text-sm"
          >
            <Download size={16} />
            Download Video
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video bg-slate-800/30 rounded-xl border border-slate-700/50 flex flex-col items-center justify-center text-slate-500">
      <PlayCircle size={48} className="mb-4 opacity-50" />
      <p>Your generated video will appear here</p>
    </div>
  );
};