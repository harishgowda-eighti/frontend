// components/IntegrationList.tsx
'use client';

import { useState } from 'react';
import IntegrationCard from '@/components/IntegrationCard';
// Make sure to import IIntegrationToolLean if it's used here,
// or define a local type if it's simpler and doesn't rely on mongoose types for client-side use
// Re-import the client-specific interface defined in page.tsx or a shared types file
import { IIntegrationToolForClient } from '../app/integration/page'; // Adjust path based on where you put IIntegrationToolForClient

interface IntegrationListProps {
    initialTools: IIntegrationToolForClient[]; // <--- Use the new interface here
}

const IntegrationList: React.FC<IntegrationListProps> = ({ initialTools }) => {
    const [tools, setTools] = useState<IIntegrationToolForClient[]>(initialTools); // <--- Use the new interface here

    const handleToolUpdate = (updatedTool: IIntegrationToolForClient) => { // <--- Use the new interface here
        setTools((prevTools) =>
            prevTools.map((tool) => (tool._id === updatedTool._id ? updatedTool : tool))
        );
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tools.map((toolData) => (
                <IntegrationCard
                    key={toolData._id || toolData.Tool} // _id is already a string, no need for .toString() here
                    scan={toolData} // You might need to adjust IntegrationCard props if 'scan' expects IIntegrationToolLean
                    onToolUpdate={handleToolUpdate}
                />
            ))}
        </div>
    );
};

export default IntegrationList;