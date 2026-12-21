import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { ensureDatabaseReady } from "./db-init";
import { loginSchema } from "./validators";

const authSecret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
const adminEmailEnv = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

const providers: NextAuthOptions["providers"] = [
  CredentialsProvider({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      await ensureDatabaseReady();
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const email = parsed.data.email.toLowerCase();
      const user = await db.user.findUnique({ where: { email } });
      if (!user || !user.passwordHash) return null;

      const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
      if (!valid) return null;

      // Reject expired temporary passwords.
      if (
        user.mustChangePassword &&
        user.tempPasswordExpiresAt &&
        user.tempPasswordExpiresAt < new Date()
      ) {
        return null;
      }

      // Bootstrap ADMIN_EMAIL if configured in env.
      let role = user.role;
      if (adminEmailEnv && email === adminEmailEnv && role !== "ADMIN") {
        const updated = await db.user.update({
          where: { id: user.id },
          data: { role: "ADMIN" },
        });
        role = updated.role;
      }

      if (role !== "ADMIN") return null;

      return {
        id: user.id,
        email: user.email,
        name: user.name ?? "Admin",
        role,
        mustChangePassword: user.mustChangePassword,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

export const isGoogleAuthEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

export const authOptions: NextAuthOptions = {
  secret: authSecret,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: {
    signIn: "/admin/login",
  },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await ensureDatabaseReady();
        const email = user.email?.trim().toLowerCase();
        if (!email) return false;

        if (adminEmailEnv && email === adminEmailEnv) {
          const dbUser = await db.user.upsert({
            where: { email },
            update: { role: "ADMIN", name: user.name ?? undefined },
            create: { email, name: user.name ?? "Admin", role: "ADMIN" },
          });
          user.id = dbUser.id;
          user.role = dbUser.role;
          return true;
        }

        const existing = await db.user.findUnique({ where: { email } });
        if (!existing || existing.role !== "ADMIN") return false;
        user.id = existing.id;
        user.role = existing.role;
        return true;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.mustChangePassword = Boolean(user.mustChangePassword);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id ?? "";
        session.user.role = token.role ?? "VIEWER";
        session.user.mustChangePassword = Boolean(token.mustChangePassword);
      }
      return session;
    },
  },
};

/**
 * Verifies the current request has an authenticated ADMIN session.
 * Returns null if unauthenticated or not an admin.
 */
export async function requireAdminSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}
