// app/api/integrations/verify/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/config/database';
import IntegrationTool, { IIntegrationToolLean } from '@/models/IntegrationTool';
import fetch from 'node-fetch';

export async function POST(req: NextRequest) {
  await connectDB();

  try {
    const { _id, url, key, value, toolName } = await req.json();

    if (!_id || !url || !key || !value) {
      return NextResponse.json({ message: 'Missing required fields: _id, url, key, value' }, { status: 400 });
    }

    // --- Start: Placeholder for actual API validation logic ---
    console.log(`Attempting to verify connection for ${toolName} at ${url} with Key: ${key} Value: ${value}`);

    let validationSuccess = false;
    let validationMessage = 'Validation failed due to unknown reason.';

    try {
      const testResponse = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${key}`,
          'X-Custom-Value': value,
          'Content-Type': 'application/json'
        },
      });

      if (testResponse.ok) {
        validationSuccess = true;
        validationMessage = 'API connection successful.';
      } else {
        validationMessage = `API connection failed with status: ${testResponse.status} - ${testResponse.statusText}`;
      }
    } catch (apiError: any) {
      validationMessage = `Could not reach API: ${apiError.message}`;
    }
    // --- End: Placeholder for actual API validation logic ---

    let updatedTool: IIntegrationToolLean | null = null;

    if (validationSuccess) {
      const currentDate = new Date().toISOString();

      // Applying the 'as unknown as' fix here for single document
      updatedTool = (await IntegrationTool.findByIdAndUpdate(
        _id,
        {
          $set: {
            URL: url,
            Key: key,
            Value: value,
            First_verfied_date: currentDate,
            Last_verfied_date: currentDate,
            Status: 'verified'
          }
        },
        { new: true }
      ).lean()) as unknown as IIntegrationToolLean;

      if (!updatedTool) {
        return NextResponse.json({ message: 'Tool not found after validation' }, { status: 404 });
      }

      return NextResponse.json({
        message: 'Connection verified and data saved!',
        updatedTool
      }, { status: 200 });

    } else {
      await IntegrationTool.findByIdAndUpdate(
        _id,
        {
          $set: {
            URL: url,
            Key: key,
            Value: value,
            Status: 'failed'
          }
        }
      );
      return NextResponse.json({ message: validationMessage }, { status: 400 });
    }

  } catch (error: any) {
    console.error('API /api/integrations/verify error:', error);
    return NextResponse.json({ message: 'Server error during verification', error: error.message }, { status: 500 });
  }
}