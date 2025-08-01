// app/api/integrations/validate-and-update/route.ts

import { NextRequest, NextResponse } from 'next/server';
import IntegrationTool from '@/models/IntegrationTool'; // Use alias if configured, or adjust path
import dbConnect from '@/config/database'; // Use alias if configured, or adjust path

// Ensure NEXT_PUBLIC_FASTAPI_DOMAIN is set in your .env.local
const FASTAPI_BASE_URL = process.env.NEXT_PUBLIC_FASTAPI_DOMAIN;

// Handle POST requests
export async function POST(req: NextRequest) {
  if (!FASTAPI_BASE_URL) {
    console.error('Environment variable NEXT_PUBLIC_FASTAPI_DOMAIN is not set.');
    return NextResponse.json(
      { message: 'Server configuration error: FastAPI domain not set.' },
      { status: 500 }
    );
  }

  await dbConnect(); // Connect to your MongoDB database

  
  try {
    const body = await req.json();

    const _id = typeof body._id === 'object' && '$oid' in body._id
    ? body._id.$oid
    : body._id;

    const {
    toolName,
    toolCodeUrl,
    url,
    access_key,
    secret_key,
    validationType,
    verify_ssl
    } = body;

    if (!_id || !toolCodeUrl || !url || !access_key || !secret_key || !validationType) {
      return NextResponse.json(
        { message: 'Missing required fields for validation.' },
        { status: 400 }
      );
    }

    // Construct the full FastAPI endpoint URL
    const fastapiEndpoint = `${FASTAPI_BASE_URL}${toolCodeUrl}`;
    console.log(`Forwarding request to FastAPI: ${fastapiEndpoint}`);

    // 1. Forward the request to your FastAPI backend
    const fastapiResponse = await fetch(fastapiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        access_key,
        secret_key,
        verify_ssl: verify_ssl ?? true
      }),
    });

    const fastapiData = await fastapiResponse.json();

    let updatedTool;
    if (fastapiResponse.ok) {
        // 2. FastAPI connection successful - update MongoDB
        const updateData: any = {
            URL: url,         // Store the provided URL
            Key: access_key,  // Store the provided Access Key into 'Key' field
            Value: secret_key, // Store the provided Secret Key into 'Value' field
            Status: 'Connected',
            Last_verfied_date: new Date().toISOString(),
        };

        if (validationType === 'initial') {
            // Only set First_verfied_date if it's the initial connection
            // And if it's not already set (optional, but good for idempotency)
            const currentTool = await IntegrationTool.findById(_id);
            if (!currentTool?.First_verfied_date) {
                updateData.First_verfied_date = new Date().toISOString();
            }
        }
        console.log('About to update tool with data:', updateData);
        console.log(_id)
        updatedTool = await IntegrationTool.findByIdAndUpdate(
            _id,
            { $set: updateData },
            { new: true, runValidators: true }
        );
        console.log('Result from DB after update:', updatedTool);
        if (!updatedTool) {
            return NextResponse.json(
            { message: 'Integration tool not found in DB after FastAPI success.' },
            { status: 404 }
            );
        }

        return NextResponse.json(
            {
            message: fastapiData.message || 'Connection successful.',
            updatedTool: updatedTool.toObject(),
            },
            { status: 200 }
        );

    } else {
        // 3. FastAPI connection failed - update MongoDB status to Failed
        const updateData: any = {
            Status: 'Failed',
            Last_verfied_date: new Date().toISOString(),
            // Important: Decide if you want to clear URL, Key, Value on failure.
            // For security or clarity, you might want to:
            // URL: '',
            // Key: '',
            // Value: '',
            // Or leave them as the last attempted values, which might be useful for debugging.
            // For now, let's keep the provided values even on failure, so user can see what failed.
            URL: url,
            Key: access_key,
            Value: secret_key,
        };

        updatedTool = await IntegrationTool.findByIdAndUpdate(
            _id,
            { $set: updateData },
            { new: true }
        );

        return NextResponse.json(
            {
            message: fastapiData.detail || fastapiData.message || 'Connection test failed at FastAPI.',
            updatedTool: updatedTool ? updatedTool.toObject() : undefined,
            },
            { status: fastapiResponse.status }
        );
        }

  } catch (error: any) {
    console.error(`Error forwarding request to FastAPI or updating MongoDB for tool:`, error);
    return NextResponse.json(
      { message: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}