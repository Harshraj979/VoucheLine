-- VoucheLine: bring a database created with the original schema
-- (text status/verdict/category/severity columns, no updated_at,
-- no complaint status) up to the current schema WITHOUT losing data.
--
-- Safe to run on a fresh database too: tables are created only when
-- missing, and every conversion step checks the current column type
-- first. Running it twice is a no-op.
--
-- This exists because `prisma db push` refuses the text -> enum
-- conversion while data is in the table (it would drop and recreate
-- the columns). The USING casts below keep every existing value.

-- 1. Enum types (no-op if they already exist).
DO $$ BEGIN
  CREATE TYPE "Verdict" AS ENUM ('VERIFIED', 'CAUTION', 'FLAGGED');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "RegistrationStatus" AS ENUM ('ACTIVE', 'PENDING', 'UNVERIFIED', 'STRUCK_OFF');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "ComplaintCategory" AS ENUM ('UPFRONT_FEE', 'UNPAID_STIPEND', 'FAKE_OFFER', 'DATA_HARVESTING', 'CERTIFICATE_MILL', 'GHOSTING');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "ComplaintSeverity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "ComplaintStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- 2. Fresh database: create the tables with the current schema.
CREATE TABLE IF NOT EXISTS "users" (
  "id" SERIAL NOT NULL,
  "email" TEXT NOT NULL,
  "password_hash" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");

CREATE TABLE IF NOT EXISTS "organizations" (
  "id" SERIAL NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "website_url" TEXT NOT NULL,
  "registration_number" TEXT,
  "jurisdiction" TEXT NOT NULL,
  "incorporation_year" INTEGER,
  "registration_status" "RegistrationStatus" NOT NULL,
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
  "verdict" "Verdict" NOT NULL,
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
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "organizations_slug_key" ON "organizations"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "organizations_domain_key" ON "organizations"("domain");
CREATE INDEX IF NOT EXISTS "organizations_verdict_idx" ON "organizations"("verdict");
CREATE INDEX IF NOT EXISTS "organizations_evaluated_at_idx" ON "organizations"("evaluated_at");

CREATE TABLE IF NOT EXISTS "complaints" (
  "id" SERIAL NOT NULL,
  "organization_id" INTEGER NOT NULL,
  "category" "ComplaintCategory" NOT NULL,
  "severity" "ComplaintSeverity" NOT NULL,
  "status" "ComplaintStatus" NOT NULL DEFAULT 'PENDING',
  "summary" TEXT NOT NULL,
  "reporter_role" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "complaints_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "complaints_organization_id_idx" ON "complaints"("organization_id");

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

-- 3. Existing database: convert the text columns to enums, keeping data.
-- Each step runs only when the column is still text.
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'organizations' AND column_name = 'registration_status'
      AND data_type = 'text'
  ) THEN
    ALTER TABLE "organizations"
      ALTER COLUMN "registration_status" TYPE "RegistrationStatus"
      USING "registration_status"::text::"RegistrationStatus";
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'organizations' AND column_name = 'verdict'
      AND data_type = 'text'
  ) THEN
    ALTER TABLE "organizations"
      ALTER COLUMN "verdict" TYPE "Verdict"
      USING "verdict"::text::"Verdict";
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'complaints' AND column_name = 'category'
      AND data_type = 'text'
  ) THEN
    ALTER TABLE "complaints"
      ALTER COLUMN "category" TYPE "ComplaintCategory"
      USING "category"::text::"ComplaintCategory";
  END IF;
END $$;

DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'complaints' AND column_name = 'severity'
      AND data_type = 'text'
  ) THEN
    ALTER TABLE "complaints"
      ALTER COLUMN "severity" TYPE "ComplaintSeverity"
      USING "severity"::text::"ComplaintSeverity";
  END IF;
END $$;

-- 4. Existing database: add the columns the old schema never had.
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "organizations"
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "organizations"
  ALTER COLUMN "registration_number" DROP NOT NULL;

ALTER TABLE "complaints"
  ADD COLUMN IF NOT EXISTS "status" "ComplaintStatus" NOT NULL DEFAULT 'PENDING';

ALTER TABLE "complaints"
  ADD COLUMN IF NOT EXISTS "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
