import express from 'express'
import { serverconfig } from './config/server.config'
import { generalErrorMiddleware } from './middlewares/error.middlware'
import { DbConnect } from './config/dbconfig';
import authRouter from './routes/auth.routes';
import cookieParser from 'cookie-parser';
import { initRedis } from './config/redisConfig';
import interviewRouter from './routes/interview.routes';
const app = express()

const allowedOrigins = new Set([
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
]);

app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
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

app.use(express.json());

app.use(cookieParser())

app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.use('/api',authRouter)
app.use('/api',interviewRouter)

app.use(generalErrorMiddleware);

app.listen(serverconfig.PORT, async()=>{
    console.log(`Server is running on ${serverconfig.PORT}`);

    await DbConnect()
    await initRedis()
})