import "next-auth";
import "next-auth/jwt";
import type { UserRole } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      phone?: string | null;
      role: UserRole;
      image?: string | null;
    };
  }

  interface User {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    role: UserRole;
    image?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    phone?: string | null;
  }
}
