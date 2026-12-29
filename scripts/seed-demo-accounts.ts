/**
 * Creates sign-in accounts for the four demo profiles created by `npm run db:seed`
 * and links each account to its profile. Safe to run again.
 *
 * Requires MONGODB_URI, BETTER_AUTH_SECRET and NEXT_PUBLIC_DEMO_PASSWORD.
 * The demo password is visible to every visitor of the site by design: only use
 * this against a sample database.
 */
import mongoose from "mongoose";
import { MongoClient } from "mongodb";
import { parseServerEnv } from "../src/server/config/env.schema";
import { createAuth } from "../src/server/auth/create-auth";
import { UserProfileModel } from "../src/server/db/models/user-profile";

async function main() {
  const env = parseServerEnv(process.env);
  const password = env.NEXT_PUBLIC_DEMO_PASSWORD;

  if (!env.MONGODB_URI || !env.BETTER_AUTH_SECRET || !password) {
    console.error("Set MONGODB_URI, BETTER_AUTH_SECRET and NEXT_PUBLIC_DEMO_PASSWORD (12+ characters) in .env.local first.");
    process.exit(1);
  }
  if (env.NODE_ENV === "production") {
    console.error("Refusing to create shared-password demo accounts while NODE_ENV is production.");
    process.exit(1);
  }

  await mongoose.connect(env.MONGODB_URI, { dbName: env.MONGODB_DB_NAME, serverSelectionTimeoutMS: 10000 });
  const client = new MongoClient(env.MONGODB_URI);
  const db = client.db(env.MONGODB_DB_NAME);

  try {
    const profiles = await UserProfileModel.find({ isDemo: true }).sort({ role: 1 });
    if (profiles.length === 0) {
      console.error("No demo profiles found. Run `npm run db:seed` first.");
      process.exit(1);
    }

    // The auth library does not create indexes itself; these keep accounts unique and lookups fast.
    await db.collection("user").createIndex({ email: 1 }, { unique: true });
    await db.collection("session").createIndex({ token: 1 }, { unique: true });
    await db.collection("session").createIndex({ userId: 1 });
    await db.collection("account").createIndex({ userId: 1 });

    const auth = createAuth(db, { secret: env.BETTER_AUTH_SECRET, baseURL: env.BETTER_AUTH_URL ?? env.NEXT_PUBLIC_APP_URL });

    for (const profile of profiles) {
      if (profile.authUserId) {
        console.log(`Already linked: ${profile.email}`);
        continue;
      }

      // An account that already uses a demo email was not created by this script. Linking it
      // would hand the demo role to whoever registered it first, so stop and ask for cleanup.
      const existing = await db.collection("user").findOne({ email: profile.email });
      if (existing) {
        throw new Error(
          `An account for ${profile.email} already exists but is not linked to its profile. ` +
            'Delete it from the "user" collection in your database and run this command again.',
        );
      }

      const created = await auth.api.signUpEmail({
        body: { name: profile.name, email: profile.email, password },
      });
      const authUserId = created.user.id;

      await UserProfileModel.updateOne({ _id: profile._id }, { $set: { authUserId } });
      console.log(`Created and linked: ${profile.email} (${profile.role})`);
    }

    console.log("Done. Demo accounts can now sign in with NEXT_PUBLIC_DEMO_PASSWORD.");
  } finally {
    await client.close();
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error("Creating demo accounts failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
