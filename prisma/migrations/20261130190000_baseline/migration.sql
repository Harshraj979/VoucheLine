-- Baseline: the schema as it was before migrations existed
-- (the original tables, with text status columns and no updated_at).
--
-- On a database created before migrations existed, this is marked as
-- already applied (`prisma migrate resolve --applied ...`) and never
-- runs — the following migration does the conversion. On a fresh
-- database it runs first and creates the original tables, which the
-- following migration then converts. Either way the end state is the
-- current schema.

CREATE TABLE IF NOT EXISTS "users" (
  "id" SERIAL NOT NULL,
  "email" TEXT NOT NULL,
  "password_hash" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

CREATE TABLE IF NOT EXISTS "organizations" (
  "id" SERIAL NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "website_url" TEXT NOT NULL,
  "registration_number" TEXT NOT NULL,
  "jurisdiction" TEXT NOT NULL,
  "incorporation_year" INTEGER,
  "registration_status" TEXT NOT NULL,
  "contact_email" TEXT NOT NULL,
  "internship_title" TEXT NOT NULL,
  "internship_description" TEXT NOT NULL,
  "stipend_monthly" TEXT NOT NULL,
  "duration_weeks" INTEGER,
  "office_address" TEXT NOT NULL,
  "linkedin_url" TEXT NOT NULL,
  "has_ssl" BOOLEAN NOT NULL DEFAULT false,
  "domain_age_days" INTEGER,
  "live_http_status" INTEGER,
  "overall_score" INTEGER NOT NULL,
  "verdict" TEXT NOT NULL,
  "registration_score" INTEGER NOT NULL,
  "website_score" INTEGER NOT NULL,
  "description_score" INTEGER NOT NULL,
  "complaint_score" INTEGER NOT NULL,
  "presence_score" INTEGER NOT NULL,
  "signals" JSONB NOT NULL,
  "red_flags" JSONB NOT NULL,
  "positive_indicators" JSONB NOT NULL,
  "evaluated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "organizations_slug_key" ON "organizations"("slug");

CREATE TABLE IF NOT EXISTS "complaints" (
  "id" SERIAL NOT NULL,
  "organization_id" INTEGER NOT NULL,
  "category" TEXT NOT NULL,
  "severity" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "reporter_role" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "complaints_pkey" PRIMARY KEY ("id")
);

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'complaints_organization_id_fkey'
  ) THEN
    ALTER TABLE "complaints"
      ADD CONSTRAINT "complaints_organization_id_fkey"
      FOREIGN KEY ("organization_id") REFERENCES "organizations"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
