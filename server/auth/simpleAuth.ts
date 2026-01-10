import session from "express-session";
import type { Express, RequestHandler } from "express";
import MemoryStore from "memorystore";

const MemStore = MemoryStore(session);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  
  // Use memory store for portability - works without database
  const sessionStore = new MemStore({
    checkPeriod: 86400000, // prune expired entries every 24h
  });
  
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret && process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production environment");
  }
  
  return session({
    secret: sessionSecret || "dev-session-secret-not-for-production",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  app.use(getSession());

  // Login route - accepts password
  app.post("/api/login", (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      console.error("ADMIN_PASSWORD environment variable not set");
      return res.status(500).json({ message: "Admin password not configured. Set ADMIN_PASSWORD environment variable." });
    }

    if (password === adminPassword) {
      (req.session as any).isAdmin = true;
      (req.session as any).user = {
        id: "admin",
        email: process.env.ADMIN_EMAIL || "admin@rymonautosales.com",
        firstName: "Admin",
        lastName: "User",
      };
      return res.json({ success: true });
    }

    return res.status(401).json({ message: "Invalid password" });
  });

  // Logout route
  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });

  // Get current user
  app.get("/api/auth/user", (req, res) => {
    const session = req.session as any;
    if (session.isAdmin && session.user) {
      return res.json({ ...session.user, isAdmin: true });
    }
    return res.status(401).json({ message: "Not authenticated" });
  });

  // Check admin status
  app.get("/api/auth/admin-status", (req, res) => {
    const session = req.session as any;
    res.json({ isAdmin: session.isAdmin === true });
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  const session = req.session as any;
  if (session.isAdmin) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};

export const isAdmin: RequestHandler = (req, res, next) => {
  const session = req.session as any;
  if (session.isAdmin) {
    return next();
  }
  return res.status(403).json({ message: "Only the shop owner can perform this action" });
};
