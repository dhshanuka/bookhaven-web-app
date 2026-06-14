import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Redirect admins away from the user landing page to the admin panel
    if (path === '/' && token?.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized({ token, req }) {
        const path = req.nextUrl.pathname;

        // Force login if no active session token exists
        if (!token) return false;

        // Restrict admin routes to ADMIN role only
        if (path.startsWith('/admin') || path.startsWith('/api/admin')) {
          return token.role === 'ADMIN';
        }

        // Allow authenticated users to view other matched paths (like /)
        return true;
      },
    },
    pages: {
      signIn: '/login',
    },
  }
);

export const config = {
  matcher: ['/', '/admin/:path*', '/api/admin/:path*'],
};
