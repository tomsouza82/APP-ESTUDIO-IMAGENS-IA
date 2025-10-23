import React, { useState } from 'react';
import { editImageWithGemini } from '../services/geminiService';
import Loader from './Loader';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
  
const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);


const ImageEditor: React.FC = () => {
  const [sourceImageFile, setSourceImageFile] = useState<File | null>(null);
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSourceImageFile(file);
      setSourceImageUrl(URL.createObjectURL(file));
      setEditedImage(null); // Clear previous edit on new image upload
      setError(null);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceImageFile || !editPrompt) {
        setError('Por favor, envie uma imagem e insira um prompt de edição.');
        return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null);
    
    try {
        const base64Data = await fileToBase64(sourceImageFile);
        const editedImageUrl = await editImageWithGemini(base64Data, sourceImageFile.type, editPrompt);
        setEditedImage(editedImageUrl);
    } catch(err: any) {
        setError(err.message || 'Falha ao editar a imagem. Por favor, tente novamente.');
        console.error(err);
    } finally {
        setIsLoading(false);
    }
  };


  return (
    <div className="bg-gray-800/50 p-6 md:p-8 rounded-2xl shadow-2xl border border-gray-700">
       <h2 className="text-2xl font-bold mb-4 text-center text-gray-200">Editor de Imagem com Gemini</h2>
       <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="image-upload" className="block text-sm font-medium text-gray-300 mb-2">
            Sua Imagem
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              {!sourceImageUrl && <UploadIcon />}
              {sourceImageUrl ? (
                <img src={sourceImageUrl} alt="Preview" className="mx-auto h-32 w-auto rounded-md" />
              ) : (
                <div className="flex text-sm text-gray-400">
                  <label htmlFor="image-upload-input" className="relative cursor-pointer bg-gray-900 rounded-md font-medium text-purple-400 hover:text-purple-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-800 focus-within:ring-purple-500 px-1">
                    <span>Envie um arquivo</span>
                    <input id="image-upload-input" name="image-upload-input" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                  </label>
                  <p className="pl-1">ou arraste e solte</p>
                </div>
              )}
               <p className="text-xs text-gray-500">PNG, JPG, GIF até 10MB</p>
            </div>
          </div>
        </div>
        <div>
            <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                Prompt de Edição
            </label>
            <input
                type="text"
                id="edit-prompt"
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="Ex: Adicione um filtro retrô, remova a pessoa no fundo..."
                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
                disabled={isLoading}
            />
        </div>
        <button
            type="submit"
            disabled={isLoading || !sourceImageFile}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-transform transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex justify-center items-center"
        >
          {isLoading ? 'Editando...' : 'Editar Imagem'}
        </button>
       </form>
       {error && <div className="mt-6 p-4 bg-red-900/50 text-red-300 border border-red-700 rounded-lg text-center">{error}</div>}
       
       <div className="mt-8">
            {isLoading && <Loader />}
            {editedImage && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <h3 className="text-lg font-semibold text-center mb-2 text-gray-300">Original</h3>
                        <div className="aspect-square bg-gray-900 rounded-lg overflow-hidden border border-gray-600">
                             <img src={sourceImageUrl!} alt="Original" className="w-full h-full object-contain" />
                        </div>
                    </div>
                     <div>
                        <h3 className="text-lg font-semibold text-center mb-2 text-gray-300">Editada</h3>
                        <div className="aspect-square bg-gray-900 rounded-lg overflow-hidden border-2 border-purple-500 shadow-lg">
                           <img src={editedImage} alt="Edited" className="w-full h-full object-contain" />
                        </div>
                    </div>
                </div>
            )}
       </div>
    </div>
  );
};

export default ImageEditor;