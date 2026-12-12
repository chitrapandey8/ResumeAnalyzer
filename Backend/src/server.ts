import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import { serverconfig } from './config/server.config';
import { generalErrorMiddleware } from './middlewares/error.middlware';
import { DbConnect } from './config/dbconfig';
import { initRedis, redisClient } from './config/redisConfig';
import authRouter from './routes/auth.routes';
import interviewRouter from './routes/interview.routes';

const app = express();

// Trust Render's reverse proxy so secure cookies and x-forwarded-proto work
app.set('trust proxy', 1);

const configuredOrigins = (serverconfig.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const defaultDevOrigins = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
];

function isOriginAllowed(origin: string): boolean {
    const clean = origin.replace(/\/+$/, '');
    if (defaultDevOrigins.includes(clean)) return true;
    return configuredOrigins.some((allowed) => {
        if (allowed === '*' || allowed === clean) return true;
        if (allowed.includes('*')) {
            const escaped = allowed
                .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
                .replace(/\*/g, '.*');
            return new RegExp(`^${escaped}$`).test(clean);
        }
        return false;
    });
}

app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isOriginAllowed(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') {
        res.sendStatus(204);
        return;
    }
    next();
});

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/', (_req, res) => {
    res.status(200).json({
        service: 'ResumePulse Backend API',
        status: 'ok',
    });
});

app.get('/api/health', (_req, res) => {
    res.status(200).json({
        status: 'ok',
        db: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
        redis: redisClient.isReady ? 'connected' : 'unavailable',
    });
});

app.use('/api', authRouter);
app.use('/api', interviewRouter);

app.use(generalErrorMiddleware);

app.listen(serverconfig.PORT, async () => {
    console.log(`Server is running on ${serverconfig.PORT} (${serverconfig.NODE_ENV})`);
    if (serverconfig.JWT_SECRET === 'secretkey' && serverconfig.NODE_ENV === 'production') {
        console.warn('WARNING: JWT_SECRET is using the insecure default value in production!');
    }
    if (!serverconfig.GEMINI_KEY) {
        console.warn('WARNING: GEMINI_KEY is not set; AI endpoints will fail until configured.');
    }

    await DbConnect();
    await initRedis();
});
