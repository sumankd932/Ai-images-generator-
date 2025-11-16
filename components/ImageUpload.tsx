import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloudIcon, XIcon } from './icons';

interface ImageUploadProps {
  onImageUpload: (file: File | null) => void;
  preview: string | null;
  disabled: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload, preview, disabled }) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onImageUpload(acceptedFiles[0]);
    }
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.png', '.jpg', '.webp'] },
    multiple: false,
    disabled,
  });
  
  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the dropzone click
    onImageUpload(null);
  };

  return (
    <div className="bg-white dark:bg-gray-900/50 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <UploadCloudIcon className="w-6 h-6 text-indigo-400" />
        Realistic Morph (Optional)
      </h2>
      <div {...getRootProps()} className={`relative w-full h-48 border-2 border-dashed rounded-lg flex items-center justify-center text-center p-4 transition-colors duration-200 ${isDragActive ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-300 dark:border-gray-600'} ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-gray-400 dark:hover:border-gray-500'}`}>
        <input {...getInputProps()} />
        {preview ? (
          <>
            <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-md" />
            {!disabled && (
                <button 
                    onClick={handleRemoveImage} 
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
                    aria-label="Remove image"
                >
                    <XIcon className="w-4 h-4" />
                </button>
            )}
          </>
        ) : (
          <div className="text-gray-500 dark:text-gray-400 pointer-events-none">
            <UploadCloudIcon className="w-10 h-10 mx-auto mb-2" />
            <p className="font-semibold">Drag & drop an image here</p>
            <p className="text-sm">or click to select a file</p>
          </div>
        )}
      </div>
       <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
        Upload an image to transform it with your prompt.
      </p>
    </div>
  );
};

export default ImageUpload;
