/**
 * Auralio Backend Server
 * Express.js + TypeScript Production Server
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// ============================================================================
// App Configuration
// ============================================================================

const app: Application = express();
const PORT = process.env.PORT || 3001;

// Security Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { success: false, error: 'Too many requests, please try again later' },
});
app.use('/api/', limiter);

// ============================================================================
// Health Check
// ============================================================================

app.get('/api/health', (req: Request, res: Response) => {
  res.json({ 
    success: true, 
    message: 'Auralio Backend is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// ============================================================================
// Error Handling Middleware
// ============================================================================

interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

const errorHandler = (
  err: AppError, 
  req: Request, 
  res: Response, 
  _next: NextFunction
): void => {
  console.error('Error:', err.message);
  
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';
  
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
  });
};

app.use(notFoundHandler);
app.use(errorHandler);

// ============================================================================
// API Routes
// ============================================================================

// Import route modules
import authRoutes from './routes/auth';
import instrumentsRoutes from './routes/instruments';
import samplesRoutes from './routes/samples';
import mappingsRoutes from './routes/mappings';
import userSettingsRoutes from './routes/user-settings';

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/instruments', instrumentsRoutes);
app.use('/api/samples', samplesRoutes);
app.use('/api/mappings', mappingsRoutes);
app.use('/api/user-settings', userSettingsRoutes);

// ============================================================================
// Server Startup
// ============================================================================

const startServer = (): void => {
  app.listen(PORT, () => {
    console.log(`🎵 Auralio Backend running on port ${PORT}`);
    console(`📡 API available at http://localhost:${PORT}/api`);
  });
};

startServer();

export default app;
