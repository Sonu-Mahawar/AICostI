import { GoogleGenAI, Chat, Modality, Type, GenerateContentResponse } from '@google/genai';

// Initialize the Google AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

let chat: Chat | null = null;

/**
 * Generates one or more images from a text prompt using the 'imagen-4.0-generate-001' model.
 */
export const generateImages = async (prompt: string, count: number = 1): Promise<string[]> => {
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: prompt,
    config: {
      numberOfImages: count,
      outputMimeType: 'image/jpeg',
      aspectRatio: '1:1',
    },
  });

  return response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
};

/**
 * Generates a single image. A convenience wrapper around generateImages.
 */
export const generateImage = async (prompt: string): Promise<string> => {
    const images = await generateImages(prompt, 1);
    if (images.length === 0) {
        throw new Error("Image generation failed to produce an image.");
    }
    return images[0];
};

/**
 * Edits an existing image based on a text prompt using 'gemini-2.5-flash-image'.
 */
export const editImage = async (prompt: string, image: { data: string; mimeType: string }): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: image.data,
            mimeType: image.mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      const base64ImageBytes: string = part.inlineData.data;
      const mimeType = part.inlineData.mimeType;
      return `data:${mimeType};base64,${base64ImageBytes}`;
    }
  }

  throw new Error("No image was generated.");
};


/**
 * Generates a single page of a story.
 */
export const generateStoryPage = async (prompt: string): Promise<{ text: string; imagePrompt: string }> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          text: {
            type: Type.STRING,
            description: "A paragraph of the story, about 50-100 words long. It should be engaging for children."
          },
          imagePrompt: {
            type: Type.STRING,
            description: "A detailed, vivid prompt for an image generator that illustrates the story text. Describe the scene, characters, and style."
          }
        },
        required: ["text", "imagePrompt"]
      },
    },
  });
  
  // The response text is a JSON string, parse it.
  const jsonText = response.text.trim();
  return JSON.parse(jsonText);
};


/**
 * Generates a detailed description for a piece of music based on a prompt.
 */
export const generateMusicDescription = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate a detailed, evocative description for a piece of music based on this prompt: "${prompt}". Describe the instruments, tempo, mood, and any potential visual scenes it could accompany. The description should be suitable for a text-to-speech engine.`,
    });
    return response.text;
};

/**
 * Generates a detailed prompt for a sound effect based on a user query.
 */
export const generateSoundEffectPrompt = async (prompt: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Generate a detailed description of a sound effect based on this user request: "${prompt}". Describe the sound's components, its texture, and the environment it occurs in. The description should be suitable for a text-to-speech engine.`,
    });
    return response.text;
};

/**
 * Generates speech from text using the text-to-speech model.
 */
export const generateSpeech = async (text: string): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("Failed to generate audio.");
    }
    return base64Audio;
};

/**
 * Starts a new chat session.
 */
export const startChat = () => {
  chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'You are a friendly and helpful creative assistant for the GenAI Studio app. You help users brainstorm ideas for new features and creative projects. Keep your responses concise and encouraging.',
    },
  });
};

/**
 * Sends a message in the current chat session.
 */
export const sendMessage = async (message: string): Promise<string> => {
  if (!chat) {
    startChat();
  }
  // The non-null assertion operator (!) is used here because startChat() ensures chat is initialized.
  const response: GenerateContentResponse = await chat!.sendMessage({ message });
  return response.text;
};

/**
 * Generates a detailed logo design prompt.
 */
export const generateLogoPrompt = async (prompt: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: `Based on the following description, create a detailed and descriptive prompt for an AI image generator to create a professional logo. The prompt should specify the style (e.g., minimalist, vintage, modern), color palette, iconography, and typography. Description: "${prompt}"`,
  });
  return response.text;
};
