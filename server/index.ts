import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import session from 'express-session';
import { useLocation } from "wouter";
import { connectToDatabase } from "./db";
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Configure session middleware
app.use(session({
  secret: process.env.SESSION_SECRET || 'lawyer-connect-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Connect to MongoDB - but don't exit if it fails
  try {
    await connectToDatabase();
    log("Connected to MongoDB successfully");
  } catch (error) {
    log(`Failed to connect to MongoDB: ${error instanceof Error ? error.message : String(error)}`);
    log("Continuing without database connection for development...");
    // Don't exit - allow the app to run without database for development
  }

  // Register API routes first
  const server = await registerRoutes(app);

  // Setup Vite in development mode
  if (app.get("env") === "development") {
    try {
      await setupVite(app, server);
      log("Vite development server setup complete");
    } catch (error) {
      log(`Vite setup failed: ${error instanceof Error ? error.message : String(error)}`);
      log("Falling back to static file serving...");
      serveStatic(app);
    }
  } else {
    serveStatic(app);
  }

  // Catch-all route for client-side routing (MUST BE LAST)
  app.get("*", (req, res) => {
    // Don't serve the main app for API routes
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "API endpoint not found" });
    }
    
    // In development mode, this should be handled by Vite middleware
    // In production, serve the built files
    if (app.get("env") === "development") {
      // This should not be reached if Vite is working properly
      res.status(500).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>LawyerConnect - Development Error</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; text-align: center; }
            .container { max-width: 600px; margin: 0 auto; }
            .error { color: #e74c3c; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🤖 LawyerConnect</h1>
            <p class="error">Development server error: Vite middleware not properly configured.</p>
            <p>Please restart the development server with: <code>npm run dev</code></p>
          </div>
        </body>
        </html>
      `);
    } else {
      // Production mode - serve built files
      const clientDistPath = path.join(process.cwd(), "dist", "public");
      res.sendFile(path.join(clientDistPath, "index.html"));
    }
  });

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
  });

  // Start the server
  const port = parseInt(process.env.PORT || '5000', 10);
  
  let isStarting = false;
  const startServer = (port: number) => {
    if (isStarting) return; // prevent re-entrancy
    isStarting = true;
    const tryListen = (p: number) => {
      server.once('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
          log(`Port ${p} is in use, trying ${p + 1}`);
          // Close before retrying to avoid ERR_SERVER_ALREADY_LISTEN
          try {
            server.close(() => {
              tryListen(p + 1);
            });
          } catch {
            tryListen(p + 1);
          }
        } else {
          console.error('Server error:', err);
          process.exit(1);
        }
      });
      server.listen(p, '0.0.0.0', () => {
        log(`Server running on http://localhost:${p}`);
        isStarting = false;
      });
    };
    tryListen(port);
  };
  
  startServer(port);
})();
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: process.env.NODE_ENV === 'production' }
}));
