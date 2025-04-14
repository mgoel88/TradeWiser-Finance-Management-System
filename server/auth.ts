import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser, insertUserSchema } from "@shared/schema";
import { ZodError } from "zod";
import { fromZodError } from "zod-validation-error";
import { 
  UserRole, 
  PASSWORD_POLICY, 
  validatePasswordStrength,
  ActivityType
} from "@shared/identity";
import { v4 as uuidv4 } from 'uuid';

declare global {
  namespace Express {
    interface User extends SelectUser {}
    interface Session {
      twoFactorVerified?: boolean;
      loginAttempts?: number;
      lastAttemptTime?: number;
      returnTo?: string;
      csrfToken?: string;
      tenantId?: number;
      tenantCode?: string;
    }
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Check if a password was used before
async function isPasswordReused(newPassword: string, passwordHistory: string[]) {
  for (const oldPassword of passwordHistory) {
    if (await comparePasswords(newPassword, oldPassword)) {
      return true;
    }
  }
  return false;
}

// Check if account is locked or password expired
function isAccountLocked(user: SelectUser): { locked: boolean; reason?: string } {
  if (user.status === 'locked') {
    return { locked: true, reason: 'Account manually locked by administrator' };
  }
  
  if (user.status === 'inactive') {
    return { locked: true, reason: 'Account is inactive' };
  }
  
  if (user.lockoutUntil && new Date(user.lockoutUntil) > new Date()) {
    return { locked: true, reason: 'Account temporarily locked due to too many failed login attempts' };
  }
  
  if (user.passwordExpiryDate && new Date(user.passwordExpiryDate) < new Date()) {
    return { locked: true, reason: 'Password expired' };
  }
  
  return { locked: false };
}

// Generate CSRF token
function generateCsrfToken(): string {
  return randomBytes(32).toString('hex');
}

// Create a user session record
async function createUserSession(userId: number, req: Request, expiresAt: Date) {
  const sessionToken = uuidv4();
  
  await storage.createUserSession({
    userId,
    sessionToken,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'] || 'Unknown',
    expiresAt,
    lastActivityAt: new Date(),
  });
  
  return sessionToken;
}

// Update user's last login timestamp
async function updateUserLastLogin(userId: number) {
  await storage.updateUser(userId, {
    lastLogin: new Date(),
    failedLoginAttempts: 0,
    lockoutUntil: null,
  });
}

// Create an audit log entry
async function createAuditLog(
  userId: number,
  activityType: ActivityType,
  req: Request,
  details?: Record<string, any>,
  success: boolean = true,
  entityId?: number
) {
  await storage.createAuditLog({
    userId,
    action: activityType,
    entityType: 'user',
    entityId: entityId || userId,
    details,
    ipAddress: req.ip,
    timestamp: new Date(),
    success,
  });
}

// Rate limiting for login attempts
function checkRateLimit(req: Request): boolean {
  const MAX_ATTEMPTS = 5;
  const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
  
  req.session.loginAttempts = req.session.loginAttempts || 0;
  req.session.lastAttemptTime = req.session.lastAttemptTime || Date.now();
  
  // Reset counter if window expired
  if (Date.now() - req.session.lastAttemptTime > WINDOW_MS) {
    req.session.loginAttempts = 0;
    req.session.lastAttemptTime = Date.now();
  }
  
  // Check if too many attempts
  if (req.session.loginAttempts >= MAX_ATTEMPTS) {
    return false; // Rate limited
  }
  
  // Increment attempt counter
  req.session.loginAttempts++;
  req.session.lastAttemptTime = Date.now();
  
  return true; // Not rate limited
}

// Middleware to ensure CSRF token is valid
function csrfProtection(req: Request, res: Response, next: NextFunction) {
  // Skip for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  const csrfToken = req.headers['x-csrf-token'] as string;
  if (!csrfToken || csrfToken !== req.session.csrfToken) {
    return res.status(403).json({ message: 'Invalid or missing CSRF token' });
  }
  
  next();
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "finlend-pro-lending-platform-secret",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 8 * 60 * 60 * 1000, // 8 hours
      sameSite: 'lax',
    }
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Generate CSRF token for each session
  app.use((req, res, next) => {
    if (!req.session.csrfToken) {
      req.session.csrfToken = generateCsrfToken();
    }
    next();
  });
  
  // Add CSRF token to all responses
  app.use((req, res, next) => {
    const originalJson = res.json;
    res.json = function(body) {
      if (body && typeof body === 'object' && !Array.isArray(body)) {
        body.csrfToken = req.session.csrfToken;
      }
      return originalJson.call(this, body);
    };
    next();
  });
  
  // Apply CSRF protection to routes except login and register
  app.use((req, res, next) => {
    if (!['/api/login', '/api/register'].includes(req.path)) {
      return csrfProtection(req, res, next);
    }
    next();
  });

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        
        // User not found
        if (!user) {
          return done(null, false, { message: "Invalid username or password" });
        }
        
        // Check if account is locked
        const lockStatus = isAccountLocked(user);
        if (lockStatus.locked) {
          return done(null, false, { message: lockStatus.reason });
        }
        
        // Verify password
        if (!(await comparePasswords(password, user.password))) {
          // Increment failed login attempts
          const failedAttempts = (user.failedLoginAttempts || 0) + 1;
          
          // Lock account if too many failed attempts
          const updates: any = { failedLoginAttempts: failedAttempts };
          if (failedAttempts >= PASSWORD_POLICY.maxFailedAttempts) {
            const lockoutTime = new Date();
            lockoutTime.setMinutes(lockoutTime.getMinutes() + PASSWORD_POLICY.lockoutDurationMinutes);
            updates.lockoutUntil = lockoutTime;
            updates.status = 'locked';
          }
          
          await storage.updateUser(user.id, updates);
          
          return done(null, false, { message: "Invalid username or password" });
        }
        
        // Check if password reset is required
        if (user.passwordResetRequired) {
          return done(null, false, { message: "Password reset required", resetRequired: true });
        }
        
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      // Check rate limiting
      if (!checkRateLimit(req)) {
        return res.status(429).json({ message: "Too many requests, please try again later" });
      }
      
      // Validate the request body
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check password strength
      const passwordCheck = validatePasswordStrength(validatedData.password);
      if (!passwordCheck.valid) {
        return res.status(400).json({ 
          message: "Password does not meet security requirements", 
          errors: passwordCheck.errors 
        });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Hash the password and create user
      const hashedPassword = await hashPassword(validatedData.password);
      
      // Set password expiry date
      const passwordExpiryDate = new Date();
      passwordExpiryDate.setDate(passwordExpiryDate.getDate() + PASSWORD_POLICY.expiryDays);
      
      // Check if tenant ID is provided and if it exists
      let tenantId = validatedData.tenantId;
      if (tenantId) {
        const tenant = await storage.getTenant(tenantId);
        if (!tenant) {
          return res.status(400).json({ message: "Invalid tenant ID" });
        }
      } else if (req.session.tenantId) {
        // If user is being created by an authenticated admin, use their tenant
        tenantId = req.session.tenantId;
      }
      
      const user = await storage.createUser({
        ...validatedData,
        tenantId,
        password: hashedPassword,
        status: 'active',
        passwordExpiryDate,
        passwordHistory: JSON.stringify([hashedPassword]),
      });

      // If user role is "borrower", create a borrower profile
      if (validatedData.role === "borrower") {
        await storage.createBorrower({
          userId: user.id,
          borrowerType: req.body.borrowerType || "Individual",
          kycStatus: "pending",
          approvalStatus: "pending",
          tenantId: user.tenantId,
        });
      }

      // Create audit log
      await createAuditLog(
        user.id,
        ActivityType.USER_CREATION,
        req,
        { 
          username: user.username, 
          role: user.role,
          tenantId: user.tenantId || null
        },
        true
      );

      // Login the user
      req.login(user, (err) => {
        if (err) return next(err);
        
        // If user has a tenant, store tenant info in session
        if (user.tenantId) {
          req.session.tenantId = user.tenantId;
        }
        
        // Remove sensitive data from response
        const { password, passwordHistory, customPermissions, ...userWithoutSensitiveData } = user;
        res.status(201).json(userWithoutSensitiveData);
      });
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = fromZodError(error);
        return res.status(400).json({ message: validationError.message });
      }
      next(error);
    }
  });

  app.post("/api/login", (req, res, next) => {
    // Check rate limiting
    if (!checkRateLimit(req)) {
      return res.status(429).json({ message: "Too many attempts, please try again later" });
    }
    
    passport.authenticate("local", async (err, user, info) => {
      if (err) return next(err);
      
      if (!user) {
        // Log failed login attempt if username exists
        const attemptedUser = await storage.getUserByUsername(req.body.username);
        if (attemptedUser) {
          await createAuditLog(
            attemptedUser.id,
            ActivityType.FAILED_LOGIN,
            req,
            { reason: info?.message || "Invalid credentials" },
            false
          );
        }
        
        return res.status(401).json({ 
          message: info?.message || "Invalid credentials",
          resetRequired: info?.resetRequired || false
        });
      }

      req.login(user, async (loginErr) => {
        if (loginErr) return next(loginErr);
        
        // Update last login time
        await updateUserLastLogin(user.id);
        
        // Create user session record
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 8); // 8 hours
        await createUserSession(user.id, req, expiresAt);
        
        // Get tenant information if user has a tenant
        if (user.tenantId) {
          const tenant = await storage.getTenant(user.tenantId);
          if (tenant) {
            // Store tenant information in session
            req.session.tenantId = tenant.id;
            req.session.tenantCode = tenant.code;
          }
        }
        
        // Log successful login
        await createAuditLog(
          user.id,
          ActivityType.LOGIN,
          req,
          { 
            username: user.username,
            tenantId: user.tenantId || null 
          }
        );
        
        // Generate new CSRF token
        req.session.csrfToken = generateCsrfToken();
        
        // If 2FA is enabled, mark session as needing verification
        if (user.twoFactorEnabled) {
          req.session.twoFactorVerified = false;
          
          // Remove sensitive data from response
          const { password, passwordHistory, customPermissions, ...userWithoutSensitiveData } = user;
          return res.json({
            ...userWithoutSensitiveData,
            requiresTwoFactor: true,
            csrfToken: req.session.csrfToken
          });
        }
        
        // Mark session as 2FA verified (no 2FA needed)
        req.session.twoFactorVerified = true;
        
        // Remove sensitive data from response
        const { password, passwordHistory, customPermissions, ...userWithoutSensitiveData } = user;
        res.json({
          ...userWithoutSensitiveData,
          csrfToken: req.session.csrfToken
        });
      });
    })(req, res, next);
  });

  app.post("/api/logout", async (req, res, next) => {
    if (req.isAuthenticated()) {
      const userId = req.user.id;
      
      // Create audit log before logout
      await createAuditLog(
        userId,
        ActivityType.LOGOUT,
        req,
        { username: req.user.username }
      );
      
      // Invalidate user session
      if (req.sessionID) {
        await storage.invalidateUserSession(req.sessionID, 'User logged out');
      }
    }
    
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    
    // Remove sensitive data from response
    const { 
      password, 
      passwordHistory, 
      twoFactorSecret,
      customPermissions,
      ...userWithoutSensitiveData 
    } = req.user;
    
    res.json(userWithoutSensitiveData);
  });
  
  // Route to verify 2FA code
  app.post("/api/verify-2fa", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }
    
    // Get user with 2FA secret
    const user = await storage.getUser(req.user.id);
    
    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      return res.status(400).json({ message: "Two-factor authentication not enabled" });
    }
    
    try {
      // Verify token using speakeasy or similar library
      // This is a placeholder - you would use a proper 2FA library
      const verified = token === user.twoFactorSecret.substring(0, 6); // Simple simulation
      
      if (!verified) {
        await createAuditLog(
          user.id,
          ActivityType.FAILED_LOGIN,
          req,
          { reason: "Invalid 2FA token" },
          false
        );
        
        return res.status(401).json({ message: "Invalid token" });
      }
      
      // Mark session as 2FA verified
      req.session.twoFactorVerified = true;
      
      await createAuditLog(
        user.id,
        ActivityType.LOGIN, 
        req, 
        { method: "2FA verified" }
      );
      
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });
  
  // Route to setup 2FA
  app.post("/api/setup-2fa", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    try {
      // Generate secret key
      // This is a placeholder - you would use a proper 2FA library
      const secret = randomBytes(20).toString('hex');
      
      // Save the secret to the user record
      await storage.updateUser(req.user.id, {
        twoFactorSecret: secret,
      });
      
      // Generate QR code URL (placeholder)
      const qrCodeUrl = `otpauth://totp/FinLend:${req.user.username}?secret=${secret}&issuer=FinLend`;
      
      await createAuditLog(
        req.user.id,
        ActivityType.TWO_FACTOR_SETUP,
        req,
        { setupStarted: true }
      );
      
      res.json({
        secret,
        qrCodeUrl,
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Route to enable 2FA after setup
  app.post("/api/enable-2fa", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }
    
    try {
      // Get user with 2FA secret
      const user = await storage.getUser(req.user.id);
      
      if (!user.twoFactorSecret) {
        return res.status(400).json({ message: "Two-factor authentication not set up" });
      }
      
      // Verify token using speakeasy or similar library
      // This is a placeholder - you would use a proper 2FA library
      const verified = token === user.twoFactorSecret.substring(0, 6); // Simple simulation
      
      if (!verified) {
        return res.status(401).json({ message: "Invalid token" });
      }
      
      // Enable 2FA
      await storage.updateUser(req.user.id, {
        twoFactorEnabled: true,
      });
      
      await createAuditLog(
        req.user.id,
        ActivityType.TWO_FACTOR_SETUP,
        req,
        { enabled: true }
      );
      
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });
  
  // Route to disable 2FA
  app.post("/api/disable-2fa", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }
    
    try {
      // Get user with 2FA secret
      const user = await storage.getUser(req.user.id);
      
      if (!user.twoFactorEnabled || !user.twoFactorSecret) {
        return res.status(400).json({ message: "Two-factor authentication not enabled" });
      }
      
      // Verify token using speakeasy or similar library
      // This is a placeholder - you would use a proper 2FA library
      const verified = token === user.twoFactorSecret.substring(0, 6); // Simple simulation
      
      if (!verified) {
        return res.status(401).json({ message: "Invalid token" });
      }
      
      // Disable 2FA
      await storage.updateUser(req.user.id, {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      });
      
      await createAuditLog(
        req.user.id,
        ActivityType.TWO_FACTOR_DISABLE,
        req,
        { disabled: true }
      );
      
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });
  
  // Route to change password
  app.post("/api/change-password", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required" });
    }
    
    try {
      // Get user
      const user = await storage.getUser(req.user.id);
      
      // Verify current password
      if (!(await comparePasswords(currentPassword, user.password))) {
        await createAuditLog(
          user.id,
          ActivityType.PASSWORD_CHANGE,
          req,
          { success: false, reason: "Current password incorrect" },
          false
        );
        
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      
      // Check password strength
      const passwordCheck = validatePasswordStrength(newPassword);
      if (!passwordCheck.valid) {
        return res.status(400).json({ 
          message: "Password does not meet security requirements", 
          errors: passwordCheck.errors 
        });
      }
      
      // Check if password was used before
      const passwordHistory = user.passwordHistory ? JSON.parse(user.passwordHistory) : [];
      if (await isPasswordReused(newPassword, passwordHistory)) {
        return res.status(400).json({ 
          message: `Cannot reuse any of your last ${PASSWORD_POLICY.preventReuse} passwords` 
        });
      }
      
      // Hash new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Update password history
      passwordHistory.push(hashedPassword);
      if (passwordHistory.length > PASSWORD_POLICY.preventReuse) {
        passwordHistory.shift();
      }
      
      // Set password expiry date
      const passwordExpiryDate = new Date();
      passwordExpiryDate.setDate(passwordExpiryDate.getDate() + PASSWORD_POLICY.expiryDays);
      
      // Update user
      await storage.updateUser(user.id, {
        password: hashedPassword,
        passwordHistory: JSON.stringify(passwordHistory),
        passwordExpiryDate,
        passwordResetRequired: false,
      });
      
      await createAuditLog(
        user.id,
        ActivityType.PASSWORD_CHANGE,
        req,
        { success: true }
      );
      
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });
  
  // Admin route to reset a user's password
  app.post("/api/admin/reset-password/:userId", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Check if user has admin role
    if (req.user.role !== UserRole.ADMIN) {
      return res.status(403).json({ message: "Not authorized" });
    }
    
    const userId = parseInt(req.params.userId);
    const { newPassword, requireChange } = req.body;
    
    if (!newPassword) {
      return res.status(400).json({ message: "New password is required" });
    }
    
    try {
      // Get user
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check password strength
      const passwordCheck = validatePasswordStrength(newPassword);
      if (!passwordCheck.valid) {
        return res.status(400).json({ 
          message: "Password does not meet security requirements", 
          errors: passwordCheck.errors 
        });
      }
      
      // Hash new password
      const hashedPassword = await hashPassword(newPassword);
      
      // Set password expiry date
      const passwordExpiryDate = new Date();
      passwordExpiryDate.setDate(passwordExpiryDate.getDate() + PASSWORD_POLICY.expiryDays);
      
      // Update user
      await storage.updateUser(userId, {
        password: hashedPassword,
        passwordExpiryDate,
        passwordResetRequired: requireChange === true,
        failedLoginAttempts: 0,
        lockoutUntil: null,
        status: 'active',
      });
      
      await createAuditLog(
        req.user.id,
        ActivityType.PASSWORD_CHANGE,
        req,
        { 
          success: true, 
          targetUserId: userId, 
          targetUsername: user.username,
          adminReset: true
        }
      );
      
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });
  
  // Admin route to lock/unlock a user account
  app.post("/api/admin/toggle-account-lock/:userId", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Check if user has admin role
    if (req.user.role !== UserRole.ADMIN) {
      return res.status(403).json({ message: "Not authorized" });
    }
    
    const userId = parseInt(req.params.userId);
    const { lock, reason } = req.body;
    
    try {
      // Get user
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Update user status
      await storage.updateUser(userId, {
        status: lock ? 'locked' : 'active',
        lockoutUntil: lock ? new Date(9999, 0, 1) : null,
        failedLoginAttempts: lock ? user.failedLoginAttempts : 0,
      });
      
      await createAuditLog(
        req.user.id,
        lock ? ActivityType.ACCOUNT_LOCKOUT : ActivityType.ACCOUNT_UNLOCK,
        req,
        { 
          success: true, 
          targetUserId: userId, 
          targetUsername: user.username,
          reason
        }
      );
      
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  });
}
