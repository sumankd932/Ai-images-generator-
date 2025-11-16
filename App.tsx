import React, { useState, useCallback, useEffect } from 'react';
import { generateImage } from './services/geminiService';
import { ImageIcon, LoaderIcon, SparklesIcon } from './components/icons';
import ImageUpload from './components/ImageUpload';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [uploadedImageFile, setUploadedImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };
  
  // Set dark mode by default
  React.useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);
  
  const handleImageUpload = useCallback((file: File | null) => {
      setUploadedImageFile(file);
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
      if (file) {
          const previewUrl = URL.createObjectURL(file);
          setImagePreview(previewUrl);
      } else {
          setImagePreview(null);
      }
  }, [imagePreview]);

  // Clean up object URL to prevent memory leaks
  useEffect(() => {
    return () => {
        if(imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }
    }
  }, [imagePreview]);


  const handleGenerateImage = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt to generate an image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const imageUrl = await generateImage(prompt, uploadedImageFile ?? undefined);
      setGeneratedImage(imageUrl);
    } catch (e) {
      const error = e as Error;
      console.error(error);
      setError(`Failed to generate image: ${error.message}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, uploadedImageFile]);

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
    if(error) setError(null);
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${isDarkMode ? 'dark bg-black text-white' : 'bg-gray-50 text-black'}`}>
      <div className="container mx-auto p-4 md:p-8">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl md:text-4xl font-bold">Suman Khadka AI Images</h1>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black dark:focus:ring-offset-gray-900 focus:ring-indigo-500"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </header>

        <main className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/3 flex flex-col gap-6">
            <div className="bg-white dark:bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <SparklesIcon className="w-6 h-6 text-indigo-400"/>
                Create Your Vision
              </h2>
              <div className="flex flex-col gap-4">
                <label htmlFor="prompt" className="font-medium text-gray-700 dark:text-gray-300">
                  Enter your prompt
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={handlePromptChange}
                  placeholder="e.g., a professional photo of a nano-sized banana on a circuit board, macro photography, hyperrealistic"
                  className="w-full h-32 p-3 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 resize-none"
                  disabled={isLoading}
                />
                <button
                  onClick={handleGenerateImage}
                  disabled={isLoading || !prompt.trim()}
                  className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                  {isLoading ? (
                    <>
                      <LoaderIcon className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                      Generating...
                    </>
                  ) : (
                    <>
                      {uploadedImageFile ? 'Morph Image' : 'Generate Image'}
                      <SparklesIcon className="ml-2 w-5 h-5"/>
                    </>
                  )}
                </button>
              </div>
            </div>
            <ImageUpload 
                onImageUpload={handleImageUpload} 
                preview={imagePreview}
                disabled={isLoading}
            />
             {error && (
              <div className="bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg relative" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}
          </div>
          <div className="lg:w-2/3">
            <div className="w-full aspect-square bg-white dark:bg-gray-900/50 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 flex items-center justify-center p-4">
              {isLoading ? (
                <div className="flex flex-col items-center gap-4 text-gray-500 dark:text-gray-400">
                  <LoaderIcon className="w-16 h-16 animate-spin text-indigo-500" />
                  <p className="text-lg">Generating your masterpiece...</p>
                  <p className="text-sm">This may take a moment.</p>
                </div>
              ) : generatedImage ? (
                <img
                  src={generatedImage}
                  alt="Generated by AI"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <div className="text-center text-gray-500 dark:text-gray-400">
                  <ImageIcon className="w-24 h-24 mx-auto mb-4" />
                  <h3 className="text-xl font-medium">Your generated image will appear here</h3>
                  <p className="mt-1">Enter a prompt and click "Generate Image" to start.</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;