-- Add new columns to the users table
ALTER TABLE "users" 
  ADD COLUMN IF NOT EXISTS "status" text DEFAULT 'active' NOT NULL,
  ADD COLUMN IF NOT EXISTS "department" text,
  ADD COLUMN IF NOT EXISTS "employee_id" text,
  ADD COLUMN IF NOT EXISTS "last_login" timestamp,
  ADD COLUMN IF NOT EXISTS "password_reset_required" boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS "two_factor_enabled" boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS "two_factor_secret" text,
  ADD COLUMN IF NOT EXISTS "failed_login_attempts" integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "lockout_until" timestamp,
  ADD COLUMN IF NOT EXISTS "password_expiry_date" timestamp,
  ADD COLUMN IF NOT EXISTS "password_history" jsonb DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS "custom_permissions" jsonb,
  ADD COLUMN IF NOT EXISTS "custom_attributes" jsonb,
  ADD COLUMN IF NOT EXISTS "updated_at" timestamp;

-- Create user_sessions table
CREATE TABLE IF NOT EXISTS "user_sessions" (
  "id" serial PRIMARY KEY,
  "user_id" integer NOT NULL REFERENCES "users"("id"),
  "session_token" text NOT NULL UNIQUE,
  "ip_address" text NOT NULL,
  "user_agent" text NOT NULL,
  "created_at" timestamp DEFAULT now(),
  "expires_at" timestamp NOT NULL,
  "last_activity_at" timestamp NOT NULL,
  "revoked_at" timestamp,
  "revoked_reason" text
);