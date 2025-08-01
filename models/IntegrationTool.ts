// models/IntegrationTool.ts

import { Schema, model, Document, Types } from 'mongoose';
import mongoose from 'mongoose'; // Make sure mongoose is imported

export interface IIntegrationToolBase {
  Tool: string;
  Type: string;
  Images?: string[];
  First_verfied_date?: string;
  Key?: string;
  Last_verfied_date?: string;
  Status?: string;
  Value?: string;
  URL?: string;
  code_url?: string; // <--- ADDED NEW FIELD HERE
  createdAt?: Date;
  updatedAt?: Date;
}

// For lean results and frontend use
// ONLY INTERFACE, NO MONGOOSE LOGIC HERE
export interface IIntegrationToolLean extends IIntegrationToolBase {
  _id?: string;
}

export interface IntegrationToolDocument extends IIntegrationToolBase, Document {}
export type IIntegrationTool = IntegrationToolDocument;

const IntegrationToolSchema = new Schema<IntegrationToolDocument>(
  {
    Tool: { type: String, required: true, unique: true, trim: true },
    Type: { type: String, required: true, trim: true },
    Images: [{ type: String, trim: true }],
    First_verfied_date: { type: String, trim: true },
    Key: { type: String, trim: true },
    Last_verfied_date: { type: String, trim: true },
    Status: { type: String, trim: true },
    Value: { type: String, trim: true },
    URL: { type: String, trim: true },
    code_url: { type: String, trim: true }, // <--- ADDED NEW FIELD IN SCHEMA
  },
  {
    timestamps: true,
    collection: 'integration_tool'
  }
);

// This is the standard Next.js-compatible way to export a Mongoose model.
// It checks if the model already exists in Mongoose's global cache.
const IntegrationTool =
  (mongoose.models?.IntegrationTool as mongoose.Model<IntegrationToolDocument>) ||
  model<IntegrationToolDocument>('IntegrationTool', IntegrationToolSchema);

export default IntegrationTool;