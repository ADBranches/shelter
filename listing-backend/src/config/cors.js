import cors from 'cors';
import { env } from './env.js';
import { isAllowedOrigin } from './network.js';

export const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin, env.CORS_ORIGIN)) return callback(null, true);
    const error = new Error('Origin not allowed by CORS');
    error.statusCode = 403;
    return callback(error);
  },

  credentials: true,

  methods: [
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS'
  ],

  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'stripe-signature'
  ],

  preflightContinue: false,
  optionsSuccessStatus: 204
};

export const corsMiddleware = cors(corsOptions);