import React, { useCallback } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';

interface SketchUploaderProps {
  previewUrl: string | null;
  onFileSelect: (file: File) => void;
  onClear: () => void;
  disabled?: boolean;
}

export const SketchUploader: React.FC<SketchUploaderProps> = ({ previewUrl, onFileSelect, onClear, disabled }) => {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (disabled) return;
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        const file = e.dataTransfer.files[0];
        if (file.type.startsWith('image/')) {
          onFileSelect(file);
        }
      }
    },
    [disabled, onFileSelect]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  if (previewUrl) {
    return (
      <div className="relative group w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border-2 border-slate-700 shadow-xl">
        <img 
          src={previewUrl} 
          alt="Uploaded sketch" 
          className="w-full h-full object-contain"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={onClear}
            className="bg-red-500/80 hover:bg-red-600 text-white p-3 rounded-full backdrop-blur-sm transition-transform hover:scale-105"
            disabled={disabled}
          >
            <X size={24} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className={`w-full aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-all cursor-pointer group
        ${disabled ? 'opacity-50 cursor-not-allowed border-slate-700 bg-slate-800' : 'border-slate-600 hover:border-blue-500 hover:bg-slate-800/50 bg-slate-800/30'}
      `}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
        id="file-upload"
        disabled={disabled}
      />
      <label htmlFor="file-upload" className="flex flex-col items-center cursor-pointer w-full h-full justify-center p-8">
        <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
          <ImageIcon className="text-slate-400 group-hover:text-blue-400 transition-colors" size={32} />
        </div>
        <h3 className="text-lg font-semibold text-slate-200 mb-2">Upload your sketch</h3>
        <p className="text-slate-400 text-center max-w-xs text-sm">
          Drag & drop or click to upload. 
          <br/><span className="text-slate-500 mt-1 block">Supports PNG, JPG, WebP</span>
        </p>
      </label>
    </div>
  );
};