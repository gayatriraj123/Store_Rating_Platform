import { NextResponse } from 'next/server'

export function proxy(request) {
  const token = request.cookies.get('token')?.value
  const pathname = request.nextUrl.pathname
  const publicRoutes = ['/login', '/signup', '/']

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  if (!token && pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
