import GitHubProvider from "next-auth/providers/github";
import connectDb from "@/db/connectDb";
import User from "@/models/User";

export const authOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "github") {
        await connectDb();
        if (!user?.email) {
          return false;
        }

        const currentUser = await User.findOne({ email: user.email });
        if (!currentUser) {
          const baseUsername = user.email.split("@")[0];
          const existingUsername = await User.findOne({ username: baseUsername });
          const uniqueUsername = existingUsername
            ? `${baseUsername}_${Date.now().toString().slice(-4)}`
            : baseUsername;

          await User.create({
            email: user.email,
            name: user.name || baseUsername,
            username: uniqueUsername,
            profilepic: user.image,
          });
        }
        return true;
      }
      return false;
    },

    async session({ session }) {
      if (!session?.user?.email) {
        return session;
      }
      await connectDb();
      const dbUser = await User.findOne({ email: session.user.email });
      if (dbUser) {
        // Preserve the original display name before setting username on session.user.name
        session.user.OriginalName = dbUser.name || session.user.name;
        session.user.name = dbUser.username;
      }
      return session;
    },
  },
};
