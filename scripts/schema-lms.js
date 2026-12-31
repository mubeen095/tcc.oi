const { sql } = require('@vercel/postgres');

if (!process.env.POSTGRES_URL) {
  console.error('Missing POSTGRES_URL. Add it to .env.deploy or pass it inline.');
  process.exit(1);
}

/**
 * Additive LMS/certification schema for TCC.
 * SAFE: creates only new tcc_* tables/indexes. Does not alter existing tables.
 * Run: npm run db:setup:lms
 */
async function main() {
  console.log('Creating additive tcc_* tables…');

  await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_lms_users_map (
      id BIGSERIAL PRIMARY KEY,
      member_id INT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      provider TEXT NOT NULL DEFAULT 'moodle',
      external_user_id TEXT,
      external_email TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (member_id, provider)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_courses (
      id BIGSERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT,
      moodle_course_id TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_cohorts (
      id BIGSERIAL PRIMARY KEY,
      course_id BIGINT REFERENCES tcc_courses(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      starts_at TIMESTAMPTZ,
      ends_at TIMESTAMPTZ,
      is_private BOOLEAN NOT NULL DEFAULT FALSE,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_enrolments (
      id BIGSERIAL PRIMARY KEY,
      member_id INT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      course_id BIGINT NOT NULL REFERENCES tcc_courses(id) ON DELETE CASCADE,
      cohort_id BIGINT REFERENCES tcc_cohorts(id) ON DELETE SET NULL,
      source TEXT NOT NULL DEFAULT 'manual',
      status TEXT NOT NULL DEFAULT 'active',
      progress_pct NUMERIC(5,2) NOT NULL DEFAULT 0,
      completed_at TIMESTAMPTZ,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (member_id, course_id, cohort_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_exams (
      id BIGSERIAL PRIMARY KEY,
      course_id BIGINT REFERENCES tcc_courses(id) ON DELETE SET NULL,
      moodle_quiz_id TEXT,
      title TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'standard',
      pass_percent NUMERIC(5,2) NOT NULL DEFAULT 60,
      duration_minutes INT,
      max_attempts INT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_exam_attempts (
      id BIGSERIAL PRIMARY KEY,
      exam_id BIGINT NOT NULL REFERENCES tcc_exams(id) ON DELETE CASCADE,
      member_id INT REFERENCES members(id) ON DELETE SET NULL,
      moodle_attempt_id TEXT,
      status TEXT NOT NULL DEFAULT 'started',
      score NUMERIC(7,2),
      max_score NUMERIC(7,2),
      passed BOOLEAN,
      integrity_status TEXT NOT NULL DEFAULT 'pending',
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      submitted_at TIMESTAMPTZ,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_proctor_events (
      id BIGSERIAL PRIMARY KEY,
      attempt_id BIGINT REFERENCES tcc_exam_attempts(id) ON DELETE CASCADE,
      member_id INT REFERENCES members(id) ON DELETE SET NULL,
      exam_id BIGINT REFERENCES tcc_exams(id) ON DELETE SET NULL,
      event_type TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'info',
      message TEXT,
      evidence_ref TEXT,
      occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      review_status TEXT NOT NULL DEFAULT 'pending',
      reviewer_member_id INT REFERENCES members(id) ON DELETE SET NULL,
      reviewed_at TIMESTAMPTZ,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_certificate_templates (
      id BIGSERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      course_id BIGINT REFERENCES tcc_courses(id) ON DELETE SET NULL,
      background_url TEXT,
      config JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_by INT REFERENCES members(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_certificates (
      id BIGSERIAL PRIMARY KEY,
      public_id TEXT NOT NULL UNIQUE,
      member_id INT REFERENCES members(id) ON DELETE SET NULL,
      course_id BIGINT REFERENCES tcc_courses(id) ON DELETE SET NULL,
      template_id BIGINT REFERENCES tcc_certificate_templates(id) ON DELETE SET NULL,
      exam_attempt_id BIGINT REFERENCES tcc_exam_attempts(id) ON DELETE SET NULL,
      recipient_name TEXT NOT NULL,
      recipient_email TEXT,
      course_title TEXT NOT NULL,
      certificate_title TEXT NOT NULL,
      issuer_name TEXT NOT NULL DEFAULT 'The Coding Company',
      issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
      expiry_date DATE,
      final_score NUMERIC(7,2),
      status TEXT NOT NULL DEFAULT 'active',
      verification_hash TEXT NOT NULL,
      pdf_url TEXT,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      issued_by INT REFERENCES members(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_certificate_status_history (
      id BIGSERIAL PRIMARY KEY,
      certificate_id BIGINT NOT NULL REFERENCES tcc_certificates(id) ON DELETE CASCADE,
      old_status TEXT,
      new_status TEXT NOT NULL,
      reason TEXT,
      actor_member_id INT REFERENCES members(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_verification_events (
      id BIGSERIAL PRIMARY KEY,
      certificate_id BIGINT REFERENCES tcc_certificates(id) ON DELETE SET NULL,
      public_id TEXT NOT NULL,
      result TEXT NOT NULL,
      source_ip_hash TEXT,
      user_agent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_audit_logs (
      id BIGSERIAL PRIMARY KEY,
      actor_member_id INT REFERENCES members(id) ON DELETE SET NULL,
      actor_role TEXT,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details JSONB NOT NULL DEFAULT '{}'::jsonb,
      ip_hash TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_proctor_reviews (
      id BIGSERIAL PRIMARY KEY,
      event_id BIGINT NOT NULL REFERENCES tcc_proctor_events(id) ON DELETE CASCADE,
      attempt_id BIGINT REFERENCES tcc_exam_attempts(id) ON DELETE SET NULL,
      reviewer_member_id INT REFERENCES members(id) ON DELETE SET NULL,
      decision TEXT NOT NULL,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_evidence_objects (
      id BIGSERIAL PRIMARY KEY,
      evidence_ref TEXT NOT NULL UNIQUE,
      attempt_id BIGINT REFERENCES tcc_exam_attempts(id) ON DELETE SET NULL,
      event_id BIGINT REFERENCES tcc_proctor_events(id) ON DELETE SET NULL,
      storage_provider TEXT NOT NULL DEFAULT 'r2',
      object_key TEXT NOT NULL,
      mime_type TEXT,
      size_bytes BIGINT,
      sha256 TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      expires_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_lms_sync_runs (
      id BIGSERIAL PRIMARY KEY,
      source TEXT NOT NULL DEFAULT 'moodle',
      status TEXT NOT NULL,
      counts JSONB NOT NULL DEFAULT '{}'::jsonb,
      error_message TEXT,
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      finished_at TIMESTAMPTZ
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_certificate_deliveries (
      id BIGSERIAL PRIMARY KEY,
      certificate_id BIGINT NOT NULL REFERENCES tcc_certificates(id) ON DELETE CASCADE,
      channel TEXT NOT NULL DEFAULT 'email',
      recipient TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      sent_at TIMESTAMPTZ,
      metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_blockchain_anchors (
      id BIGSERIAL PRIMARY KEY,
      certificate_id BIGINT NOT NULL REFERENCES tcc_certificates(id) ON DELETE CASCADE,
      chain_id INT NOT NULL,
      chain_name TEXT NOT NULL DEFAULT 'base',
      contract_address TEXT NOT NULL,
      cert_key TEXT NOT NULL,
      record_hash TEXT NOT NULL,
      anchor_status TEXT NOT NULL DEFAULT 'pending',
      anchor_tx_hash TEXT,
      anchor_block_number BIGINT,
      anchored_at TIMESTAMPTZ,
      revoke_status TEXT NOT NULL DEFAULT 'not_required',
      revoke_tx_hash TEXT,
      revoke_block_number BIGINT,
      revoked_at TIMESTAMPTZ,
      attempts INT NOT NULL DEFAULT 0,
      last_error TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (certificate_id, chain_id)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS tcc_api_idempotency_keys (
      key TEXT PRIMARY KEY,
      scope TEXT NOT NULL,
      response_status INT,
      response_body JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '24 hours'
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS tcc_users_map_member_idx ON tcc_lms_users_map (member_id)`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS tcc_enrolments_default_cohort_uidx ON tcc_enrolments (member_id, course_id) WHERE cohort_id IS NULL`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_enrolments_member_idx ON tcc_enrolments (member_id)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_enrolments_course_idx ON tcc_enrolments (course_id)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_attempts_exam_idx ON tcc_exam_attempts (exam_id)`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS tcc_attempts_exam_moodle_idx ON tcc_exam_attempts (exam_id, moodle_attempt_id) WHERE moodle_attempt_id IS NOT NULL`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_attempts_member_idx ON tcc_exam_attempts (member_id)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_proctor_attempt_idx ON tcc_proctor_events (attempt_id, occurred_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_proctor_review_idx ON tcc_proctor_events (review_status, severity)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_certs_public_idx ON tcc_certificates (public_id)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_certs_member_idx ON tcc_certificates (member_id)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_certs_status_idx ON tcc_certificates (status)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_verify_public_idx ON tcc_verification_events (public_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_audit_action_idx ON tcc_audit_logs (action, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_reviews_event_idx ON tcc_proctor_reviews (event_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_reviews_attempt_idx ON tcc_proctor_reviews (attempt_id)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_evidence_attempt_idx ON tcc_evidence_objects (attempt_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_sync_runs_started_idx ON tcc_lms_sync_runs (started_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_deliveries_cert_idx ON tcc_certificate_deliveries (certificate_id)`;
  await sql`CREATE INDEX IF NOT EXISTS tcc_chain_anchor_status_idx ON tcc_blockchain_anchors (anchor_status, revoke_status, updated_at DESC)`;

  console.log('Done. Additive TCC LMS/cert tables are ready.');
}

main().catch((err) => {
  console.error('LMS schema setup failed:', err.message);
  process.exit(1);
});
