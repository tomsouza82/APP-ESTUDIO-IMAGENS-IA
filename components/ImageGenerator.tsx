import React, { useState } from 'react';
import { generateImageWithImagen } from '../services/geminiService';
import Loader from './Loader';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) {
      setError('Por favor, insira um prompt para gerar a imagem.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageUrl = await generateImageWithImagen(prompt);
      setGeneratedImage(imageUrl);
    } catch (err: any) {
      setError(err.message || 'Falha ao gerar a imagem. Por favor, tente novamente.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-800/50 p-6 md:p-8 rounded-2xl shadow-2xl border border-gray-700">
      <h2 className="text-2xl font-bold mb-4 text-center text-gray-200">Gerador de Imagem com Imagen 4</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
            Seu Prompt
          </label>
          <textarea
            id="prompt"
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ex: Um astronauta surfando em uma onda cósmica, estilo arte digital..."
            className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex justify-center items-center"
        >
          {isLoading ? 'Gerando...' : 'Gerar Imagem'}
        </button>
      </form>

      {error && <div className="mt-6 p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg text-center">{error}</div>}

      <div className="mt-8">
        {isLoading && <Loader />}
        {generatedImage && (
          <div className="aspect-square bg-gray-900 rounded-lg overflow-hidden border-2 border-purple-500 shadow-lg animate-fade-in">
            <img src={generatedImage} alt="Generated" className="w-full h-full object-contain" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;