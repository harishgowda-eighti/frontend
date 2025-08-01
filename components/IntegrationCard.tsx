// components/IntegrationCard.tsx
'use client';

import React, { useState } from 'react'; // Import useState
import Image from 'next/image';
import Link from 'next/link';
import { IIntegrationToolLean } from '@/models/IntegrationTool';
import ConnectIntegrationModal from './ConnectIntegrationModal'; // Import the new modal component
import { IIntegrationToolForClient } from '../app/integration/page';

interface IntegrationCardProps {
  scan: IIntegrationToolForClient;
  onToolUpdate: (updatedTool: IIntegrationToolForClient) => void;
  // ... other props
}


const IntegrationCard: React.FC<IntegrationCardProps> = ({ scan, onToolUpdate }) => {
    const { Tool, Type, Images, _id, Key, Value, First_verfied_date, Last_verfied_date, URL, Status } = scan; // Destructure URL and Status

    const [isModalOpen, setIsModalOpen] = useState(false); // State for modal visibility

    const imageSrc = Images && Images.length > 0 ? `/images/${Images[0]}` : '/images/placeholder.jpg';

    // Determine if the tool is "connected" based on Key, URL, Value, and Status
    const isConnected = !!Key && Key.trim() !== '' &&
                        !!Value && Value.trim() !== '' &&
                        !!URL && URL.trim() !== '' &&
                        Status === 'verified'; // Check for 'verified' status

    const formatDate = (dateString?: string) => {
        if (!dateString || dateString.trim() === '') return 'N/A';

        // Check if the string is already in a standard format (e.g., ISO) that Date constructor handles
        try {
            const date = new Date(dateString);
            if (!isNaN(date.getTime())) {
                return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
            }
        } catch (e) {
            // Fall through to custom parsing if native parsing fails
        }

        // Custom parsing for "DD/MM/YYYY HH:MM AM" or "DD/MM/YYYY HH:MM PM"
        const parts = dateString.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})\s+(AM|PM)/);

        if (parts) {
            const day = parseInt(parts[1], 10);
            const month = parseInt(parts[2], 10) - 1; // Month is 0-indexed in JavaScript Date
            const year = parseInt(parts[3], 10);
            let hours = parseInt(parts[4], 10);
            const minutes = parseInt(parts[5], 10);
            const ampm = parts[6];

            if (ampm === 'PM' && hours < 12) { hours += 12; }
            else if (ampm === 'AM' && hours === 12) { hours = 0; }

            const date = new Date(year, month, day, hours, minutes);

            if (isNaN(date.getTime()) || date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
                return 'Invalid Date Format';
            }
            return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        }

        return 'Invalid Date';
    };

    const handleConnectionUpdate = (updatedTool: IIntegrationToolForClient) => {
      onToolUpdate(updatedTool);
      setIsModalOpen(false);
  };

    return(
      <div className="rounded-xl shadow-md relative">
      <Image
        src={imageSrc}
        alt={Tool || 'Integration Image'}
        width={0}
        height={0}
        sizes='100vw'
        style={{ width: '100%', height: '150px', objectFit: 'cover',objectPosition: 'center',display: 'block' }}
        className="rounded-t-xl"
      />
      <div className="p-4">
        <div className="text-left md:text-center lg:text-left mb-6">
          <div className="text-gray-600">{Type}</div>
          <div className="flex flex-wrap items-center justify-between">
            <h3 className="text-xl font-bold flex flex-wrap items-center">
              {Tool}
              {isConnected && ( // Show "Connected" only if status is 'verified'
                  <span className="ml-2 px-2 py-1 bg-green-200 text-green-800 text-xs font-semibold rounded-full">
                      Connected
                  </span>
              )}
              {/* Optional: Show Failed status */}
              {Status === 'failed' && (
                  <span className="ml-2 px-2 py-1 bg-red-200 text-red-800 text-xs font-semibold rounded-full">
                      Failed
                  </span>
              )}
            </h3>
            <div className="text-xs text-gray-500 mt-1 lg:mt-0 ml-auto text-right">
                <div>Created: {formatDate(First_verfied_date)}</div>
                <div>Last Verified: {formatDate(Last_verfied_date)}</div>
            </div>
          </div>
        </div>

        <div className="border border-gray-100 mb-5"></div>

        <div className="flex flex-col lg:flex-row justify-between mb-4">
          {_id ? (
            <button
              onClick={() => setIsModalOpen(true)} // Open modal on button click
              className="h-[36px] bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-center text-sm w-full"
            >
              Connect
            </button>
          ) : (
            <span className="h-[36px] bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-center text-sm cursor-not-allowed w-full">
              Details (N/A)
            </span>
          )}
        </div>
      </div>

      {/* Render the modal */}
      <ConnectIntegrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        tool={scan} // Pass the current tool data to the modal
        onConnectionUpdate={handleConnectionUpdate}
      />
    </div>
    );
}

export default IntegrationCard;