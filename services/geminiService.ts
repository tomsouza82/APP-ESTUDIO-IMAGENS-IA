import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const handleApiError = (error: unknown): never => {
  console.error("Gemini API Error:", error);
  if (typeof error === 'object' && error !== null && 'error' in error) {
    const apiError = (error as any).error;
    if (apiError.status === 'RESOURCE_EXHAUSTED' || apiError.code === 429) {
      throw new Error(
        'Você excedeu sua cota de API. Por favor, verifique seu plano e detalhes de faturamento. Para mais informações, acesse: https://ai.google.dev/gemini-api/docs/rate-limits'
      );
    }
    if (apiError.message) {
        throw new Error(`Erro da API: ${apiError.message}`);
    }
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error('Ocorreu um erro inesperado ao se comunicar com a API.');
};

/**
 * Generates an image using the Imagen 4 model.
 * @param prompt The text prompt to generate the image from.
 * @returns A base64 encoded image URL (data:image/png;base64,...).
 */
export const generateImageWithImagen = async (prompt: string): Promise<string> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/png',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
      return `data:image/png;base64,${base64ImageBytes}`;
    } else {
      throw new Error("Nenhuma imagem foi gerada pela API.");
    }
  } catch (error) {
    handleApiError(error);
  }
};

/**
 * Edits an existing image using Gemini 2.5 Flash Image model.
 * @param base64ImageData The base64 encoded string of the source image.
 * @param mimeType The MIME type of the source image (e.g., 'image/png').
 * @param prompt The text prompt describing the desired edits.
 * @returns A base64 encoded image URL of the edited image.
 */
export const editImageWithGemini = async (base64ImageData: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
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
        return `data:image/png;base64,${base64ImageBytes}`;
      }
    }
    
    throw new Error("A API não retornou uma imagem editada.");

  } catch (error) {
    handleApiError(error);
  }
};