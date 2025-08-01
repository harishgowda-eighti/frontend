// components/ConnectIntegrationModal.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { IIntegrationToolForClient } from '../app/integration/page'; // Ensure this type includes 'code_url'

interface ConnectIntegrationModalProps {
    isOpen: boolean;
    onClose: () => void;
    tool: IIntegrationToolForClient;
    onConnectionUpdate: (updatedTool: IIntegrationToolForClient) => void;
}

const ConnectIntegrationModal: React.FC<ConnectIntegrationModalProps> = ({
  isOpen,
  onClose,
  tool,
  onConnectionUpdate,
}) => {
  const [apiURL, setApiURL] = useState(tool.URL || '');
  const [apiKey, setApiKey] = useState(tool.Key || ''); // This will be access_key
  const [apiValue, setApiValue] = useState(tool.Value || ''); // This will be secret_key
  const [validationMessage, setValidationMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Determine if the "Re-validate" button should be shown
  const showRevalidateButton = !!tool.Key && !!tool.URL && !!tool.Value &&
                               tool.Key.trim() !== '' && tool.URL.trim() !== '' && tool.Value.trim() !== '';

  // Effect to update form fields when tool prop changes (e.g., if re-opened for a different tool)
  useEffect(() => {
    setApiURL(tool.URL || '');
    setApiKey(tool.Key || '');
    setApiValue(tool.Value || '');
    setValidationMessage(''); // Clear message on re-open
  }, [tool, isOpen]);

  // Effect to handle body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'; // Disable scrolling
    } else {
      document.body.style.overflow = ''; // Re-enable scrolling
    }

    // Cleanup function to ensure scrolling is re-enabled if component unmounts
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]); // Depend on isOpen

  if (!isOpen) return null;

  // Determine image source
  const imageSrc = tool.Images && tool.Images.length > 0 ? `/images/${tool.Images[0]}` : '/images/placeholder.jpg';

  const handleValidation = async (type: 'initial' | 'revalidation') => {
    setIsLoading(true);
    setValidationMessage('');

    // The endpoint will now be your Next.js internal API route.
    // This route will then call your FastAPI backend.
    const internalNextJsApiEndpoint = `/api/integrations/validate-and-update`;

    try {
      const response = await fetch(internalNextJsApiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          _id: tool._id, // Send the tool ID
          toolName: tool.Tool, // Send tool name
          toolCodeUrl: tool.code_url, // Send the code_url to identify the FastAPI endpoint
          url: apiURL,
          // Map frontend fields to backend expectations
          access_key: apiKey,
          secret_key: apiValue,
          validationType: type, // 'initial' or 'revalidation'
          verify_ssl: true // Assuming true for now, can add a checkbox later
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setValidationMessage(`Validation successful: ${data.message}`);
        onConnectionUpdate(data.updatedTool); // Server returns updated tool
      } else {
        setValidationMessage(`Validation failed: ${data.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error('Validation API call failed:', error);
      setValidationMessage(`Error connecting: ${error.message || 'Network error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Add onClick to the overlay to close the modal if clicked outside the content
    <div className="fixed inset-0 bg-transparent backdrop-blur-sm bg-opacity-75 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 relative" onClick={(e) => e.stopPropagation()}> {/* Prevent clicks inside from closing */}
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-2xl font-bold"
          aria-label="Close modal"
        >
          &times;
        </button>

        <h2 className="text-2xl font-bold text-center mb-4 text-gray-800">Connect to {tool.Tool}</h2>

        {/* Tool Information (Image, Name, Type) */}
        <div className="flex flex-col items-center mb-6 border-b pb-4">
          <Image
            src={imageSrc}
            alt={`${tool.Tool} Image`}
            width={120}
            height={120}
            className="rounded-lg mb-3 object-cover shadow-sm"
          />
          <h3 className="text-xl font-semibold text-gray-900">{tool.Tool}</h3>
          <p className="text-gray-600 text-sm">{tool.Type}</p>
        </div>

        {/* Input Form */}
        <div className="mb-6">
          <div className="mb-4">
            <label htmlFor="apiUrl" className="block text-gray-700 text-sm font-bold mb-2">
              API URL:
            </label>
            <input
              type="text"
              id="apiUrl"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={apiURL}
              onChange={(e) => setApiURL(e.target.value)}
              placeholder="e.g., https://api.your-service.com/v1"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="apiKey" className="block text-gray-700 text-sm font-bold mb-2">
              API Access Key:
            </label>
            <input
              type="password" // Use password type for sensitivity
              id="apiKey"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Your API Access Key (maps to 'Key')"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="apiValue" className="block text-gray-700 text-sm font-bold mb-2">
              API Secret Key:
            </label>
            <input
              type="password" // Changed to password type as it's a secret key
              id="apiValue"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={apiValue}
              onChange={(e) => setApiValue(e.target.value)}
              placeholder="Your API Secret Key (maps to 'Value')"
            />
          </div>
        </div>

        {validationMessage && (
          <p className={`mb-4 text-center font-semibold ${validationMessage.includes('successful') ? 'text-green-600' : 'text-red-600'}`}>
            {validationMessage}
          </p>
        )}

        {/* Buttons */}
        <div className="flex justify-end space-x-3">
          {showRevalidateButton ? (
            <button
              onClick={() => handleValidation('revalidation')}
              className={`bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? 'Revalidating...' : 'Re-Validate Existing'}
            </button>
          ) : (
            <button
              onClick={() => handleValidation('initial')}
              className={`bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? 'Verifying...' : 'Verify & Connect'}
            </button>
          )}
          <button
            onClick={onClose}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            disabled={isLoading} // Disable close during loading
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConnectIntegrationModal;