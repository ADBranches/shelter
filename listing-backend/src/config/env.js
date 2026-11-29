import dotenv from 'dotenv';
import { resolveNetworkConfig } from './network.js';
dotenv.config();

const positiveInt = (value, fallback) => {
  const parsed = Number.parseInt(value || '', 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';
const network = resolveNetworkConfig({ ...process.env, NODE_ENV });

const resolveJwtSecret = (envNames) => {
  const names = Array.isArray(envNames) ? envNames : [envNames];
  const matchedName = names.find((name) => process.env[name]);
  const value = matchedName ? process.env[matchedName] : '';
  if (!value || value.length < 32) {
    throw new Error(`Missing or insecure ${names.join(' or ')}. Set a unique secret of at least 32 characters in your environment.`);
  }
  return value;
};

export const env = {
  NODE_ENV,
  PORT: parseInt(process.env.PORT || '5000', 10),
  API_PREFIX: process.env.API_PREFIX || '/api/v1',
  PROXY_SECRET: process.env.PROXY_SECRET || '',
  APP_URL: process.env.APP_URL || 'http://localhost:3000',
  AUTH_COOKIE_SAME_SITE: process.env.AUTH_COOKIE_SAME_SITE ||
    (isProduction ? 'none' : 'lax'),

  DATABASE_URL: process.env.DATABASE_URL || '',
  DIRECT_URL: process.env.DIRECT_URL || '',

  JWT: {
    ACCESS_SECRET: resolveJwtSecret('JWT_ACCESS_SECRET'),
    ACCESS_EXPIRATION: process.env.JWT_ACCESS_EXPIRATION || '15m',
    REFRESH_SECRET: resolveJwtSecret('JWT_REFRESH_SECRET'),
    REFRESH_EXPIRATION: process.env.JWT_REFRESH_EXPIRATION || '7d',
    RESET_SECRET: resolveJwtSecret(['JWT_RESET_SECRET', 'JWT_PASSWORD_RESET_SECRET']),
    RESET_EXPIRATION: process.env.JWT_RESET_EXPIRATION || '15m',
    VERIFY_SECRET: resolveJwtSecret(['JWT_VERIFY_SECRET', 'JWT_EMAIL_SECRET']),
    VERIFY_EXPIRATION: process.env.JWT_VERIFY_EXPIRATION || '24h'
  },

  ...network,

  STRIPE: {
    SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
    WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
    SUCCESS_URL: process.env.STRIPE_SUCCESS_URL || 'http://localhost:3000/#/property-detail?id={PROPERTY_ID}&unlock_status=success',
    CANCEL_URL: process.env.STRIPE_CANCEL_URL || 'http://localhost:3000/#/property-detail?id={PROPERTY_ID}&unlock_status=cancelled'
  },

  R2: {
    ACCOUNT_ID: process.env.R2_ACCOUNT_ID || '',
    ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID || '',
    SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY || '',
    BUCKET_NAME: process.env.R2_BUCKET_NAME || 'sheltered-property-media',
    PUBLIC_URL: process.env.R2_PUBLIC_URL || process.env.R2_PUBLIC_DOMAIN || '',
    MAX_IMAGE_SIZE_BYTES: positiveInt(process.env.R2_MAX_IMAGE_SIZE_BYTES, 12 * 1024 * 1024),
    MAX_VIDEO_SIZE_BYTES: positiveInt(process.env.R2_MAX_VIDEO_SIZE_BYTES, 100 * 1024 * 1024),
    MAX_THUMBNAIL_SIZE_BYTES: positiveInt(process.env.R2_MAX_THUMBNAIL_SIZE_BYTES, 1024 * 1024),
    UPLOAD_URL_TTL_SECONDS: positiveInt(process.env.R2_UPLOAD_URL_TTL_SECONDS, 900),
    UPLOAD_BATCH_TTL_MINUTES: positiveInt(process.env.R2_UPLOAD_BATCH_TTL_MINUTES, 1440)
  },

  MAILJET: {
    API_KEY_PUBLIC: process.env.MJ_APIKEY_PUBLIC || '',
    API_KEY_PRIVATE: process.env.MJ_APIKEY_PRIVATE || '',
    FROM_EMAIL: process.env.EMAIL_FROM || '',
    FROM_NAME: process.env.EMAIL_FROM_NAME || 'Shelter'
  },

  RATE_LIMIT: {
    WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
    MAX: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '300', 10),
    AUTH_MAX: parseInt(process.env.AUTH_RATE_LIMIT_MAX_REQUESTS || '10', 10)
  }
};
