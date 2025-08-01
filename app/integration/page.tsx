// app/integration/page.tsx
// IMPORTANT: NO 'use client' HERE! This file must be a Server Component.

import connectDB from '@/config/database';
import IntegrationTool, { IIntegrationToolLean } from '../../models/IntegrationTool';
import IntegrationList from '@/components/IntegrationList'; // Import the separated Client Component

// Define a new interface for data passed to the client
// This ensures _id is always a string and dates are handled
export interface IIntegrationToolForClient {
  _id: string;
  Tool: string;
  Type: string;
  Images: string[];
  First_verfied_date?: string;
  Key: string;
  Last_verfied_date?: string;
  Status: string;
  Value: string;
  URL: string;
  code_url?: string; // Add this line
}

const Integrationpage = async () => {
  let toolsFromDB: IIntegrationToolForClient[] = []; // Use the client-specific interface here

  try {
    await connectDB();
    console.log("Integrationpage: Database connection SUCCEEDED.");
  } catch (error: any) {
    console.error("Integrationpage: Database connection FAILED:", error);
    return (
      <section className="px-4 py-6">
        <div className="container-xl lg:container m-auto px-4 py-6">
          <p className="text-red-500">Error: Could not connect to the database in Integrationpage . Please try again later.</p>
        </div>
      </section>
    );
  }

  try {
    console.log("Integrationpage: Attempting to fetch tools from DB.");
    // Fetch lean documents
    const rawTools = await IntegrationTool.find({}).lean();

    // Manually convert ObjectId to string and any Date objects to ISO strings
    toolsFromDB = rawTools.map(tool => {
        const clientTool: IIntegrationToolForClient = {
            ...tool,
            _id: tool._id.toString(), // Convert ObjectId to string

            // Handle Date objects if they exist in your schema
            // Mongoose Lean() returns actual Date objects, which also have toJSON methods.
            // Convert them to ISO strings for proper serialization.
            First_verfied_date: tool.First_verfied_date
  ? (typeof tool.First_verfied_date === 'object' && 'toISOString' in tool.First_verfied_date
      ? (tool.First_verfied_date as Date).toISOString()
      : tool.First_verfied_date)
  : undefined,
Last_verfied_date: tool.Last_verfied_date
  ? (typeof tool.Last_verfied_date === 'object' && 'toISOString' in tool.Last_verfied_date
      ? (tool.Last_verfied_date as Date).toISOString()
      : tool.Last_verfied_date)
  : undefined,

            // If there are other properties in IIntegrationToolLean, ensure they are copied
            // or explicitly assigned if they need transformation
            Tool: tool.Tool,
            Type: tool.Type,
            Images: tool.Images ?? [],
            Key: tool.Key ?? "",
            Status: tool.Status ?? "",
            Value: tool.Value ?? "",
            URL: tool.URL ?? "",
            // ... copy other properties as needed from tool to clientTool
        };
        return clientTool;
    });

    console.log(`Integrationpage: Successfully fetched ${toolsFromDB.length} tools.`);
  } catch (error: any) {
    console.error("Integrationpage: FAILED to fetch tools from DB:", error);
    return (
      <section className="px-4 py-6">
        <div className="container-xl lg:container m-auto px-4 py-6">
          <p className="text-red-500">Error: Could not retrieve integrations. Please try again later.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 py-6">
      <div className="container-xl lg:container m-auto px-4 py-6">
        {toolsFromDB.length === 0 ? (
          <p>No Integrations available from the database.</p>
        ) : (
          <IntegrationList initialTools={toolsFromDB} />
        )}
      </div>
    </section>
  );
};

export default Integrationpage;