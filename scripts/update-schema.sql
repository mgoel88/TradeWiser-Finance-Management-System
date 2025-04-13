-- Create user_sessions table for session tracking
CREATE TABLE IF NOT EXISTS user_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token VARCHAR(255) NOT NULL UNIQUE,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  last_activity_at TIMESTAMP NOT NULL,
  revoked_at TIMESTAMP,
  revoked_reason VARCHAR(255)
);

-- Create index on session_token for fast lookups
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(session_token);

-- Create index on user_id for querying a user's sessions
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);

-- Create index on expiry for cleanup operations
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);

-- Add required security fields to users table if they don't exist
DO $$
BEGIN
  -- Add status field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'status') THEN
    ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT 'active';
  END IF;

  -- Add password history field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'password_history') THEN
    ALTER TABLE users ADD COLUMN password_history TEXT;
  END IF;

  -- Add password expiry field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'password_expiry_date') THEN
    ALTER TABLE users ADD COLUMN password_expiry_date TIMESTAMP;
  END IF;

  -- Add password reset required field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'password_reset_required') THEN
    ALTER TABLE users ADD COLUMN password_reset_required BOOLEAN DEFAULT FALSE;
  END IF;

  -- Add failed login attempts field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'failed_login_attempts') THEN
    ALTER TABLE users ADD COLUMN failed_login_attempts INTEGER DEFAULT 0;
  END IF;

  -- Add lockout until field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'lockout_until') THEN
    ALTER TABLE users ADD COLUMN lockout_until TIMESTAMP;
  END IF;

  -- Add last login field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'last_login') THEN
    ALTER TABLE users ADD COLUMN last_login TIMESTAMP;
  END IF;

  -- Add two-factor authentication fields if they don't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'two_factor_enabled') THEN
    ALTER TABLE users ADD COLUMN two_factor_enabled BOOLEAN DEFAULT FALSE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'two_factor_secret') THEN
    ALTER TABLE users ADD COLUMN two_factor_secret TEXT;
  END IF;

  -- Add custom permissions field if it doesn't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'custom_permissions') THEN
    ALTER TABLE users ADD COLUMN custom_permissions TEXT;
  END IF;
  
  -- Add department and employee ID fields if they don't exist
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'department') THEN
    ALTER TABLE users ADD COLUMN department VARCHAR(100);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'employee_id') THEN
    ALTER TABLE users ADD COLUMN employee_id VARCHAR(50);
  END IF;
END $$;

-- Update audit_logs table to include success field if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'audit_logs' AND column_name = 'success') THEN
    ALTER TABLE audit_logs ADD COLUMN success BOOLEAN DEFAULT TRUE;
  END IF;
END $$;

-- Add default timestamp to created_at field in users table
DO $$
BEGIN
  EXECUTE 'ALTER TABLE users ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP';
EXCEPTION
  WHEN others THEN NULL;
END $$;

-- Rename column_name to columns with snake_case for consistency (if not already done)
DO $$
BEGIN
  -- Check if columns need to be renamed
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'passwordhistory') THEN
    ALTER TABLE users RENAME COLUMN passwordhistory TO password_history;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'passwordexpirydate') THEN
    ALTER TABLE users RENAME COLUMN passwordexpirydate TO password_expiry_date;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'passwordresetrequired') THEN
    ALTER TABLE users RENAME COLUMN passwordresetrequired TO password_reset_required;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'failedloginattempts') THEN
    ALTER TABLE users RENAME COLUMN failedloginattempts TO failed_login_attempts;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'lockoutuntil') THEN
    ALTER TABLE users RENAME COLUMN lockoutuntil TO lockout_until;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'lastlogin') THEN
    ALTER TABLE users RENAME COLUMN lastlogin TO last_login;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'twofactorenabled') THEN
    ALTER TABLE users RENAME COLUMN twofactorenabled TO two_factor_enabled;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'twofactorsecret') THEN
    ALTER TABLE users RENAME COLUMN twofactorsecret TO two_factor_secret;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'custompermissions') THEN
    ALTER TABLE users RENAME COLUMN custompermissions TO custom_permissions;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'employeeid') THEN
    ALTER TABLE users RENAME COLUMN employeeid TO employee_id;
  END IF;
END $$;