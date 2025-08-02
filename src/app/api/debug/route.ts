/**
 * Debug Route - Test database and config issues
 */

import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Test 1: Environment config
    console.log('Testing environment config...');
    const { config } = await import('@/lib/config/env');
    console.log('Config loaded successfully');
    
    // Test 2: Database client
    console.log('Testing database client...');
    const { db } = await import('@/lib/db/client');
    console.log('Database client loaded successfully');
    
    // Test 3: Simple query
    console.log('Testing database query...');
    const result = await db.$queryRaw`SELECT 1 as test`;
    console.log('Database query successful:', result);
    
    // Convert BigInt to string for JSON serialization
    const serializedResult = JSON.parse(JSON.stringify(result, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    ));
    
    return NextResponse.json({ 
      success: true, 
      message: 'All tests passed',
      result: serializedResult
    });
    
  } catch (error) {
    console.error('Debug API Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}