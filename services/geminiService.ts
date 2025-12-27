import { GoogleGenAI } from "@google/genai";

// Helper to convert File to Base64 string (raw bytes)
export const fileToGenericBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Url = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/png;base64,")
      const base64String = base64Url.split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const generateVideoFromSketch = async (
  imageFile: File,
  promptText: string,
  onStatusUpdate: (status: string) => void
): Promise<string> => {
  // Always use the API key from the environment variable
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please select a key via the UI.");
  }

  // Always create a new instance with the latest key
  const ai = new GoogleGenAI({ apiKey });

  onStatusUpdate("Preparing your sketch...");
  const base64Image = await fileToGenericBase64(imageFile);

  onStatusUpdate("Sending request to Gemini Veo...");
  
  // Using the fast preview model for better interactivity
  const modelName = 'veo-3.1-fast-generate-preview';
  
  try {
    let operation = await ai.models.generateVideos({
      model: modelName,
      prompt: promptText || "Cinematic shot, highly detailed, moving elements", // Default prompt if empty
      image: {
        imageBytes: base64Image,
        mimeType: imageFile.type,
      },
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9' 
      }
    });

    onStatusUpdate("Dreaming up the video (this may take a minute)...");

    // Polling loop
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      onStatusUpdate("Rendering frames...");
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (operation.error) {
      throw new Error(operation.error.message || "Video generation failed.");
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) {
      throw new Error("No video URI returned.");
    }

    // Append API Key to the URI for download/playback using the env var
    return `${videoUri}&key=${apiKey}`;

  } catch (error: any) {
    console.error("Gemini Video Generation Error:", error);
    if (error.message?.includes("Requested entity was not found")) {
        throw new Error("API Key session expired or invalid. Please select your key again.");
    }
    throw error;
  }
};