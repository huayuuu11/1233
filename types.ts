export interface GenerationState {
  isGenerating: boolean;
  statusMessage: string;
  progress: number; // 0-100 placeholder for UX
  videoUri: string | null;
  error: string | null;
}

export interface SketchInput {
  file: File | null;
  previewUrl: string | null;
  prompt: string;
}

// Window interface extension for AI Studio key selection
declare global {
  // Define the interface that matches the existing global declaration's expectation
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  
  // Note: We do not declare 'aistudio' on Window here to avoid conflict with the existing environment declaration.
  // The environment's declaration expects 'aistudio' to be of type 'AIStudio', which we defined above.
}