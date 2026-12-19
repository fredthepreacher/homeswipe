import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { Pool } from "pg";
import * as schema from "./schema";

type Db = NodePgDatabase<typeof schema>;

// Public Supabase Root 2021 CA, downloaded from this project's Database Settings:
// https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt
// SHA-256: 80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA
// Optional SUPABASE_CA_CERT lets deployments rotate the public CA independently.
const SUPABASE_ROOT_CA = "-----BEGIN CERTIFICATE-----\nMIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL\nBQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l\ndyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh\nc2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow\nazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD\nYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug\nUm9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW\nQyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q\nDmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2\nGtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi\ncvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4\nO4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt\nNaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX\nuXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt\naUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU\ntVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b\nVW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6\njB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx\nCea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2\nCMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P\no/bKiIz+Fq8=\n-----END CERTIFICATE-----\n";


let cached: Db | null = null;

function init(): Db {
  if (cached) return cached;

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL environment variable is required but was not provided."
    );
  }

  if (connectionString.includes("REPLACE_ME")) {
    throw new Error(
      "DATABASE_URL is still the placeholder value. Set it to your Supabase " +
        "transaction-pooler connection string (port 6543)."
    );
  }

  // Vercel runs each request in a lambda instance that keeps its own pool, so
  // the per-instance cap has to stay small or Supavisor's client limit is
  // exhausted under modest concurrency. Point DATABASE_URL at the transaction
  // pooler (port 6543), not the direct connection (5432).
  const dbUrl = new URL(connectionString);
  const isSupabase =
    dbUrl.hostname.endsWith(".pooler.supabase.com") ||
    dbUrl.hostname.endsWith(".supabase.co");

  // pg-connection-string's SSL URL options otherwise override the explicit
  // TLS config. Trust Supabase's official CA and still verify the server name.
  if (isSupabase) {
    for (const name of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey"]) {
      dbUrl.searchParams.delete(name);
    }
  }
  const ca = process.env.SUPABASE_CA_CERT?.replace(/\\n/g, "\n").trim()
    || SUPABASE_ROOT_CA;
  const pool = new Pool({
    connectionString: isSupabase ? dbUrl.toString() : connectionString,
    ...(isSupabase ? { ssl: { ca, rejectUnauthorized: true } } : {}),
    max: Number(process.env.PGPOOL_MAX ?? 3),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });

  cached = drizzle(pool, { schema });
  return cached;
}

/**
 * Bypasses row-level security. Use only where a request legitimately acts
 * outside a single user's scope: admin endpoints (which do their own role
 * check), audit logging, and first-time user provisioning.
 *
 * Connection setup is deferred to first use. `next build` evaluates every route
 * module to collect page data, and validating eagerly at import time would make
 * a reachable database a build requirement.
 */
export const dbAdmin: Db = new Proxy({} as Db, {
  get(_target, prop, receiver) {
    const db = init();
    const value = Reflect.get(db as object, prop, receiver);
    return typeof value === "function" ? value.bind(db) : value;
  },
});

export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export type JwtClaims = Record<string, unknown> & { sub: string };

/**
 * Runs `fn` with Postgres session state carrying the caller's JWT claims, so
 * RLS policies evaluate against the real user.
 *
 * The transaction is not optional. `set_config(..., true)` and `SET LOCAL ROLE`
 * are scoped to the surrounding transaction — issue the same queries outside
 * one and the claims never apply, RLS sees an anonymous caller, and reads come
 * back empty rather than erroring.
 */
export async function withClaims<T>(
  claims: JwtClaims,
  fn: (tx: Tx) => Promise<T>
): Promise<T> {
  return dbAdmin.transaction(async (tx) => {
    // Claims first: once the role is dropped to `authenticated` we no longer
    // want to depend on the connecting role's privileges.
    await tx.execute(
      sql`select set_config('request.jwt.claims', ${JSON.stringify(claims)}, true)`
    );
    await tx.execute(sql`set local role authenticated`);
    return fn(tx);
  });
}
