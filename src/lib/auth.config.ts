import type { NextAuthConfig } from "next-auth";
import type { UserRole } from "@prisma/client";

const ADMIN_ROLE_SET = new Set(["SUPER_ADMIN", "ADMIN", "MANAGER", "STAFF"]);

export const authConfig = {
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === "production"
          ? "__Secure-nsgs.session-token"
          : "nsgs.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.phone = user.phone ?? null;
        token.name = user.name;
        token.email = user.email;
      }
      if (trigger === "update" && session?.user) {
        if (session.user.name) token.name = session.user.name;
        if (session.user.phone !== undefined) token.phone = session.user.phone;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.role = token.role as UserRole;
        session.user.phone = (token.phone as string | null) ?? null;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const pathname = nextUrl.pathname;
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;

      if (pathname.startsWith("/admin")) {
        if (pathname === "/admin/login") {
          if (isLoggedIn && role && ADMIN_ROLE_SET.has(role)) {
            return Response.redirect(new URL("/admin", nextUrl));
          }
          return true;
        }
        if (!isLoggedIn) {
          return Response.redirect(new URL("/admin/login", nextUrl));
        }
        if (!role || !ADMIN_ROLE_SET.has(role)) {
          return Response.redirect(new URL("/?error=unauthorized", nextUrl));
        }
        return true;
      }

      if (pathname.startsWith("/account")) {
        if (!isLoggedIn) {
          const loginUrl = new URL("/login", nextUrl);
          loginUrl.searchParams.set("callbackUrl", pathname);
          return Response.redirect(loginUrl);
        }
        return true;
      }

      return true;
    },
  },
  providers: [],
  trustHost: true,
} satisfies NextAuthConfig;
