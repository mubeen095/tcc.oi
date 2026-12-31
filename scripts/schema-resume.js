const { sql } = require('@vercel/postgres');

if (!process.env.POSTGRES_URL) {
  console.error('Missing POSTGRES_URL. Add it to .env.deploy or pass it inline.');
  process.exit(1);
}

/**
 * Additive Resume -> Portfolio schema for TCC.
 * SAFE: creates only new tcc_* tables/indexes. Never alters or drops existing tables.
 * Run: npm run db:setup:resume
 */
async function main() {
  console.log('Creating additive tcc_* portfolio tables...');

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_resume_drafts (
      member_id INT PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      config JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_portfolios (
      id BIGSERIAL PRIMARY KEY,
      member_id INT NOT NULL UNIQUE REFERENCES members(id) ON DELETE CASCADE,
      slug TEXT NOT NULL UNIQUE,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      config JSONB NOT NULL DEFAULT '{}'::jsonb,
      status TEXT NOT NULL DEFAULT 'draft',
      published_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_portfolio_revisions (
      id BIGSERIAL PRIMARY KEY,
      portfolio_id BIGINT NOT NULL REFERENCES tcc_portfolios(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      data JSONB NOT NULL DEFAULT '{}'::jsonb,
      config JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS tcc_portfolio_revisions_portfolio_idx ON tcc_portfolio_revisions (portfolio_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_portfolios_status_idx ON tcc_portfolios (status)`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS tcc_portfolios_slug_uidx ON tcc_portfolios (slug)`;

  console.log('Done. Additive TCC portfolio tables are ready. Run npm run db:setup:lms for certificates.');
}

main().catch((err) => {
  console.error('Portfolio schema setup failed:', err.message);
  process.exit(1);
});
