import cookieParser from 'cookie-parser';
import express from 'express';
import morgan from 'morgan';
import config from './config.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', config.trustProxy);
app.use(morgan(config.isDevelopment ? 'dev' : 'combined'));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser(config.cookieSecret));

app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
