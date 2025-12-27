import React, { useState, useRef } from 'react';
import { ApiKeySelector } from './components/ApiKeySelector';
import { SketchUploader } from './components/SketchUploader';
import { VideoResult } from './components/VideoResult';
import { generateVideoFromSketch } from './services/geminiService';
import { SketchInput, GenerationState } from './types';
import { Wand2, PenTool, LayoutTemplate } from 'lucide-react';

const App: React.FC = () => {
  const [hasApiKey, setHasApiKey] = useState(false);
  const [sketch, setSketch] = useState<SketchInput>({
    file: null,
    previewUrl: null,
    prompt: '',
  });
  
  const [genState, setGenState] = useState<GenerationState>({
    isGenerating: false,
    statusMessage: '',
    progress: 0,
    videoUri: null,
    error: null,
  });

  const handleFileSelect = (file: File) => {
    // Revoke previous URL if exists to avoid memory leaks
    if (sketch.previewUrl) {
      URL.revokeObjectURL(sketch.previewUrl);
    }
    setSketch({
      ...sketch,
      file,
      previewUrl: URL.createObjectURL(file),
    });
    // Reset generation state on new file
    setGenState(prev => ({ ...prev, videoUri: null, error: null }));
  };

  const handleClearFile = () => {
    if (sketch.previewUrl) URL.revokeObjectURL(sketch.previewUrl);
    setSketch({ file: null, previewUrl: null, prompt: '' });
    setGenState({ isGenerating: false, statusMessage: '', progress: 0, videoUri: null, error: null });
  };

  const handleGenerate = async () => {
    if (!sketch.file || !process.env.API_KEY) return;

    setGenState({
      isGenerating: true,
      statusMessage: "Initializing...",
      progress: 0,
      videoUri: null,
      error: null,
    });

    try {
      const videoUrl = await generateVideoFromSketch(
        sketch.file,
        sketch.prompt,
        (status) => setGenState(prev => ({ ...prev, statusMessage: status }))
      );
      setGenState(prev => ({
        ...prev,
        isGenerating: false,
        videoUri: videoUrl,
        statusMessage: "Complete!"
      }));
    } catch (err: any) {
      // If key expired, allow re-selection
      if (err.message?.includes("API Key session expired")) {
        setHasApiKey(false);
      }
      setGenState(prev => ({
        ...prev,
        isGenerating: false,
        error: err.message || "An unexpected error occurred."
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-blue-500/30">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Header */}
        <header className="mb-10 text-center sm:text-left flex flex-col sm:flex-row sm:items-end justify-between border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-2">
              Sketch2Live
            </h1>
            <p className="text-slate-400 max-w-lg">
              Bring your hand-drawn sketches to life with Gemini Veo. 
              Upload a drawing, describe the motion, and watch it move.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center gap-2 text-slate-500 text-sm font-medium">
            <span className="flex items-center gap-1"><PenTool size={14}/> Draw</span>
            <span className="h-px w-4 bg-slate-700"></span>
            <span className="flex items-center gap-1"><Wand2 size={14}/> Generate</span>
            <span className="h-px w-4 bg-slate-700"></span>
            <span className="flex items-center gap-1"><LayoutTemplate size={14}/> Watch</span>
          </div>
        </header>

        {/* API Key Section */}
        <ApiKeySelector onKeySelected={() => setHasApiKey(true)} />

        <main className={`grid lg:grid-cols-2 gap-8 transition-opacity duration-500 ${hasApiKey ? 'opacity-100' : 'opacity-50 pointer-events-none filter blur-[1px]'}`}>
          
          {/* Input Column */}
          <div className="flex flex-col gap-6">
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-sm">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <PenTool className="text-purple-400" size={20} />
                Input Sketch
              </h2>
              
              <SketchUploader 
                previewUrl={sketch.previewUrl}
                onFileSelect={handleFileSelect}
                onClear={handleClearFile}
                disabled={genState.isGenerating}
              />

              <div className="mt-6 space-y-2">
                <label className="text-sm font-medium text-slate-300 ml-1">
                  Motion Prompt <span className="text-slate-500 font-normal">(Optional but recommended)</span>
                </label>
                <textarea
                  value={sketch.prompt}
                  onChange={(e) => setSketch({ ...sketch, prompt: e.target.value })}
                  placeholder="Describe how the sketch should move (e.g., 'The cat blinks and looks around', 'The water flows rapidly')..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none h-28 transition-all"
                  disabled={genState.isGenerating}
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={!sketch.file || genState.isGenerating || !hasApiKey}
                className={`w-full mt-6 py-3 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg
                  ${!sketch.file || genState.isGenerating || !hasApiKey
                    ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-blue-900/20 hover:shadow-blue-900/40 active:scale-[0.98]'
                  }
                `}
              >
                {genState.isGenerating ? (
                  <span className="flex items-center gap-2">Generating...</span>
                ) : (
                  <>
                    <Wand2 size={20} /> Generate Video
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Column */}
          <div className="flex flex-col gap-6">
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-sm h-full">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <LayoutTemplate className="text-blue-400" size={20} />
                Result
              </h2>
              
              <div className="h-full flex flex-col">
                <VideoResult 
                  videoUrl={genState.videoUri} 
                  isLoading={genState.isGenerating}
                  statusMessage={genState.statusMessage}
                  error={genState.error}
                />
                
                {/* Instructions / Tips when empty */}
                {!genState.videoUri && !genState.isGenerating && !genState.error && (
                  <div className="mt-8 px-4 py-4 bg-slate-800/80 rounded-lg border border-slate-700/50">
                    <h4 className="text-sm font-semibold text-slate-300 mb-2">Tips for best results:</h4>
                    <ul className="text-sm text-slate-400 space-y-2 list-disc pl-4">
                      <li>Use clear, high-contrast sketches.</li>
                      <li>Avoid cluttered backgrounds.</li>
                      <li>Describe the specific movement you want in the prompt.</li>
                      <li>The process usually takes 1-2 minutes.</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default App;