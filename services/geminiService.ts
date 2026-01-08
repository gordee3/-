
import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Audio Helper Functions
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const getGrandfatherWisdom = async (gingerbreadName: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User is baking a "${gingerbreadName}" gingerbread in Chubarov's bakery. Write a single wise, deep, and slightly nostalgic sentence in Russian from the perspective of an old Russian grandfather. He must explain that making and sharing gingerbread is the best way to find love and understand the true meaning of life.`,
    });
    return response.text?.trim() || "В каждом прянике — частица души.";
  } catch (error) {
    return "Любовь через пряник — это кратчайший путь к истине.";
  }
};

export const playGrandfatherVoice = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Прочитай по-доброму, как старый русский дедушка: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Charon' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBuffer = await decodeAudioData(decodeBase64(base64Audio), audioContext, 24000, 1);
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
      return audioBuffer.duration;
    }
  } catch (error) {}
  return 3;
};

export const playFinalPhrase = async () => {
  return playGrandfatherVoice("Вот она, любовь за пряники");
};

export const generateGrandfatherImage = async () => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: [{
        text: 'Cinematic portrait of a kind, elderly Russian baker with a big white beard, wearing a traditional embroidered apron, standing in a cozy sunlit wooden kitchen, holding a large golden tray with "SDK" logo engraved in the center of the tray. Warm lighting, dust particles in the air, 4k resolution, fairy tale style.',
      }],
    });
    
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.error("Image gen error", error);
  }
  return "https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&q=80&w=800"; // Fallback
};

export const getCharacterReaction = async (gingerbreadName: string, currentLoveLevel: number) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User offered a "${gingerbreadName}" gingerbread. Love: ${currentLoveLevel}%. Reaction in Russian.`,
    });
    return response.text || "Это прекрасно.";
  } catch (error) {
    return "Спасибо за тепло.";
  }
};
