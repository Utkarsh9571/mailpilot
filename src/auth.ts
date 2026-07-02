import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

// Determine if we should run in mock mode
const isMockMode = !process.env.AUTH_GOOGLE_ID || !process.env.AUTH_GOOGLE_SECRET;

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: isMockMode
    ? [
        Credentials({
          name: "Mock Account",
          credentials: {
            username: { label: "Username", type: "text", placeholder: "demo-user" },
            password: { label: "Password", type: "password" }
          },
          async authorize() {
            // In mock mode, allow any login as a mock user
            return {
              id: "mock-user-123",
              name: "Demo Evaluator",
              email: "evaluator@example.com",
              image: "https://avatar.iran.liara.run/public/33",
            };
          }
        })
      ]
    : [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID,
          clientSecret: process.env.AUTH_GOOGLE_SECRET,
          authorization: {
            params: {
              scope: "openid email profile https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.modify",
              access_type: "offline",
              prompt: "consent",
            },
          },
        }),
      ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.expiresAt = account.expires_at;
      }
      return token;
    },
    async session({ session, token }) {
      // Pass the accessToken to the frontend/API routes
      (session as any).accessToken = token.accessToken;
      (session as any).user.id = token.sub || "mock-user-123";
      return session;
    },
  },
  pages: {
    signIn: "/",
  },
  secret: process.env.AUTH_SECRET || "supersecretforlocaldevelopmentonly",
});
