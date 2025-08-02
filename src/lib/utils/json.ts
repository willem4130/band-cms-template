/**
 * JSON Utilities for handling BigInt and other serialization issues
 */

/**
 * Safely serialize data with BigInt support for NextResponse.json()
 */
export function safeJsonResponse(data: any, init?: ResponseInit) {
  // Convert BigInt values to strings to prevent serialization errors
  const serializedData = JSON.parse(JSON.stringify(data, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  ));
  
  return { data: serializedData, init };
}

/**
 * BigInt replacer function for JSON.stringify
 */
export function bigIntReplacer(key: string, value: any) {
  return typeof value === 'bigint' ? value.toString() : value;
}

/**
 * Recursively convert BigInt values in an object to strings
 */
export function convertBigInts(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === 'bigint') {
    return obj.toString();
  }
  
  if (Array.isArray(obj)) {
    return obj.map(convertBigInts);
  }
  
  if (typeof obj === 'object') {
    const converted: any = {};
    for (const [key, value] of Object.entries(obj)) {
      converted[key] = convertBigInts(value);
    }
    return converted;
  }
  
  return obj;
}