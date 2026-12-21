import { env } from "../env.ts";
import { pocketIdProviderId } from "../helpers/auth/pocketIdProviderId.ts";
import { betterAuth } from "better-auth";
import { genericOAuth } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import pg from "pg";

const timestampFields = { createdAt: "created_at", updatedAt: "updated_at" };

/**
 * Pocket ID is the only way to sign in. Its OIDC client allows one user
 * group, so Pocket ID decides who has access.
 *
 * db/migrations/0001_better_auth.sql defines the tables, with the snake_case
 * names of the field mapping below.
 */
export const auth = betterAuth({
  telemetry: { enabled: false },
  database: new pg.Pool({
    connectionString: env.DATABASE_URL,
    application_name: "delingo-auth",
    options: "-c search_path=better_auth",
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.APP_URL,
  advanced: {
    database: { generateId: "uuid" },
    // Behind Cloudflare, the client IP address is in cf-connecting-ip.
    ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"] },
  },
  user: {
    modelName: "users",
    fields: { emailVerified: "email_verified", ...timestampFields },
  },
  session: {
    modelName: "sessions",
    fields: {
      userId: "user_id",
      expiresAt: "expires_at",
      ipAddress: "ip_address",
      userAgent: "user_agent",
      ...timestampFields,
    },
  },
  account: {
    modelName: "accounts",
    fields: {
      userId: "user_id",
      accountId: "account_id",
      providerId: "provider_id",
      accessToken: "access_token",
      refreshToken: "refresh_token",
      idToken: "id_token",
      accessTokenExpiresAt: "access_token_expires_at",
      refreshTokenExpiresAt: "refresh_token_expires_at",
      ...timestampFields,
    },
  },
  verification: {
    modelName: "verifications",
    fields: { expiresAt: "expires_at", ...timestampFields },
  },
  plugins: [
    genericOAuth({
      config: [
        {
          providerId: pocketIdProviderId,
          clientId: env.POCKET_ID_CLIENT_ID,
          clientSecret: env.POCKET_ID_CLIENT_SECRET,
          scopes: ["openid", "email", "profile"],
          discoveryUrl: `${env.POCKET_ID_ISSUER}/.well-known/openid-configuration`,
          pkce: true,
        },
      ],
    }),
    // Must be the last plugin.
    tanstackStartCookies(),
  ],
});
