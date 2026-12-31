const { sql } = require('@vercel/postgres');

if (!process.env.POSTGRES_URL) {
  console.error('Missing POSTGRES_URL.');
  console.error('Add POSTGRES_URL to .env.deploy (copy from Vercel/Neon) or run:');
  console.error('  POSTGRES_URL="postgres://..." npm run db:setup');
  process.exit(1);
}

async function main() {
  console.log('Creating tables…');
  await sql`
    CREATE TABLE IF NOT EXISTS members (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      role TEXT NOT NULL DEFAULT 'member',
      phone TEXT,
      phone_verified_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  /* Existing databases get the new columns without a destructive rebuild. */
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS phone TEXT`;
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS phone_verified_at TIMESTAMPTZ`;
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS member_type TEXT`;
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS college TEXT`;
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS year_of_study TEXT`;
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS designation TEXT`;
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS linkedin_url TEXT`;
  /* If the old passkey_hash column still exists, rename it to password_hash. */
  await sql`ALTER TABLE members ADD COLUMN IF NOT EXISTS password_hash TEXT`;
  /* Only migrate data from passkey_hash if the old column exists (existing databases). */
  await sql`DO $$ BEGIN IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'members' AND column_name = 'passkey_hash') THEN
    UPDATE members SET password_hash = passkey_hash WHERE passkey_hash IS NOT NULL;
    ALTER TABLE members DROP COLUMN passkey_hash;
  END IF; END $$`;
  await sql`
    CREATE UNIQUE INDEX IF NOT EXISTS members_phone_unique_idx
    ON members (phone) WHERE phone IS NOT NULL
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      member_id INT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      form_type TEXT NOT NULL,
      email TEXT,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS otp_challenges (
      id UUID PRIMARY KEY,
      phone TEXT NOT NULL,
      email TEXT,
      purpose TEXT NOT NULL DEFAULT 'lead',
      code_hash TEXT NOT NULL,
      attempts INT NOT NULL DEFAULT 0,
      verified_at TIMESTAMPTZ,
      consumed_at TIMESTAMPTZ,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE otp_challenges ADD COLUMN IF NOT EXISTS email TEXT`;
  await sql`ALTER TABLE otp_challenges ADD COLUMN IF NOT EXISTS purpose TEXT NOT NULL DEFAULT 'lead'`;
  await sql`ALTER TABLE otp_challenges ADD COLUMN IF NOT EXISTS consumed_at TIMESTAMPTZ`;
  await sql`
    CREATE INDEX IF NOT EXISTS otp_challenges_phone_created_idx
    ON otp_challenges (phone, created_at DESC)
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS otp_challenges_phone_purpose_idx
    ON otp_challenges (phone, purpose, created_at DESC)
  `;
  /* Backs the /api/forms rate limiter (hashed IP + recency). */
  await sql`
    CREATE INDEX IF NOT EXISTS submissions_ip_created_idx
    ON submissions ((payload->>'_ip'), created_at DESC)
  `;

  // promote the first admin: set your email below, run: ADMIN_EMAIL=you@x.com npm run db:setup
  const adminEmail = process.env.ADMIN_EMAIL;
  if (adminEmail) {
    await sql`UPDATE members SET role = 'admin' WHERE email = ${adminEmail.trim().toLowerCase()}`;
    console.log(`Promoted ${adminEmail} to admin (if the account exists).`);
  }
  console.log('Done. Tables ready: members, sessions, submissions, otp_challenges.');
}

main().catch((err) => {
  console.error('Schema setup failed:', err.message);
  process.exit(1);
});