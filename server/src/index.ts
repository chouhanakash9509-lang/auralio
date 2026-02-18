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
// Types
// ============================================================================

interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

// ============================================================================
// Health Check
// ============================================================================

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ 
    success: true, 
    message: 'Auralio Backend is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// ============================================================================
// API Routes
// ============================================================================

// Auth Routes
const authRouter = express.Router();
authRouter.post('/register', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Registration endpoint' });
});
authRouter.post('/login', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Login endpoint' });
});
authRouter.post('/logout', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Logout endpoint' });
});
authRouter.get('/me', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Get user endpoint' });
});
app.use('/api/auth', authRouter);

// Instruments Routes
const instrumentsRouter = express.Router();
instrumentsRouter.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: [
      { id: 'piano', name: 'Grand Piano', icon: '🎹' },
      { id: 'drums', name: 'Drum Kit', icon: '🥁' },
      { id: 'guitar', name: 'Acoustic Guitar', icon: '🎸' },
      { id: 'ukulele', name: 'Ukulele', icon: '🎸' },
      { id: 'harmonium', name: 'Harmonium', icon: '🎹' },
      { id: 'violin', name: 'Concert Violin', icon: '🎻' },
      { id: 'flute', name: 'Concert Flute', icon: '🪈' },
      { id: 'synth', name: 'Analog Synth', icon: '🎛️' },
      { id: 'tabla', name: 'Tabla', icon: '🪘' },
      { id: 'dholak', name: 'Dholak', icon: '🥁' },
      { id: 'cajon', name: 'Cajon', icon: '🪵' },
      { id: 'sitar', name: 'Sitar', icon: '🎵' },
    ]
  });
});
instrumentsRouter.get('/:id', (req: Request, res: Response) => {
  res.json({ success: true, data: { id: req.params.id } });
});
app.use('/api/instruments', instrumentsRouter);

// Samples Routes
const samplesRouter = express.Router();
samplesRouter.get('/', (_req: Request, res: Response) => {
  res.json({ success: true, data: [], message: 'Sample metadata endpoint' });
});
samplesRouter.get('/:id', (req: Request, res: Response) => {
  res.json({ success: true, data: { id: req.params.id } });
});
app.use('/api/samples', samplesRouter);

// Mappings Routes
const mappingsRouter = express.Router();
mappingsRouter.get('/', (_req: Request, res: Response) => {
  res.json({ success: true, data: {}, message: 'Keyboard mappings endpoint' });
});
mappingsRouter.post('/', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Mapping saved' });
});
app.use('/api/mappings', mappingsRouter);

// User Settings Routes
const userSettingsRouter = express.Router();
userSettingsRouter.get('/', (_req: Request, res: Response) => {
  res.json({ success: true, data: { masterVolume: 0.7, defaultInstrument: 'piano' } });
});
userSettingsRouter.put('/', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Settings updated', data: req.body });
});
app.use('/api/user-settings', userSettingsRouter);

// ============================================================================
// Error Handling Middleware
// ============================================================================

const errorHandler = (
  err: AppError, 
  _req: Request, 
  res: Response, 
  _next: NextFunction
): void => {
  console.error('Error:', err.message);
  
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Internal server error';
  
  res.status(statusCode).json({
    success: false,
    error: message,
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
// Server Startup
// ============================================================================

app.listen(PORT, () => {
  console.log(`🎵 Auralio Backend running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
});

export default app;
