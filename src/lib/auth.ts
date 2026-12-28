import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { authConfig } from "./auth.config";
import { loginSchema } from "./validations/auth";
import { checkRateLimit } from "./security";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;

        const limit = checkRateLimit(`auth:login:${email}`, 10, 60_000 * 5);
        if (!limit.allowed) {
          throw new Error("Too many login attempts. Please try again in a few minutes.");
        }

        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            passwordHash: true,
            role: true,
            isActive: true,
            image: true,
          },
        });

        if (!user || !user.passwordHash || !user.isActive) {
          return null;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger, session }) {
      const updated = await authConfig.callbacks.jwt({
        token,
        user,
        trigger,
        session,
      });

      // Re-verify active status and role from DB periodically on server requests
      if (updated.id && !user) {
        try {
          const dbUser = await prisma.user.findUnique({
            where: { id: updated.id as string },
            select: { role: true, isActive: true, name: true, phone: true },
          });
          if (!dbUser || !dbUser.isActive) {
            return { ...updated, id: "", role: "CUSTOMER" as const };
          }
          updated.role = dbUser.role;
          updated.name = dbUser.name;
          updated.phone = dbUser.phone;
        } catch {
          // Keep existing token on transient DB error; strict checks happen in auth-guards
        }
      }
      return updated;
    },
  },
});
