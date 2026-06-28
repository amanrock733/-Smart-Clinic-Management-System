import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Check if we are running in Demo Mode on Vercel
  const isDemoMode = process.env.NEXT_PUBLIC_IS_DEMO === 'true' || process.env.IS_DEMO_MODE === 'true';

  if (isDemoMode) {
    // Block all mutations (POST, PUT, DELETE, PATCH)
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
      // Allow specific endpoints that do not mutate or are specifically for demo/login
      const allowedPaths = ['/api/auth/login', '/api/auth/demo'];
      
      if (allowedPaths.some(p => request.nextUrl.pathname.startsWith(p))) {
        return NextResponse.next();
      }

      // Return a standard 403 Forbidden with a clear demo mode message
      return NextResponse.json(
        { error: 'Demo Mode: Write operations are disabled.' },
        { status: 403 }
      );
    }
  }
  
  return NextResponse.next();
}

export const config = {
  // Apply middleware to all API routes
  matcher: '/api/:path*',
};
