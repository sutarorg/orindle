import { NextResponse } from 'next/server';
// Frontend-stage boundary only. Stage 6 must implement persistence, Resend delivery, retry, and audit handling.
export async function POST(){return NextResponse.json({status:'unavailable',message:'Contact submissions are not connected yet. Please try again after support is available.'},{status:503});}
