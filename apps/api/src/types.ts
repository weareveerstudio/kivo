import type { Context } from 'hono';
import type { User } from '@kivo/shared';

export interface EmailAddress {
  email: string;
  name?: string;
}

export interface CloudflareEmailMessage {
  from: EmailAddress;
  to: EmailAddress[];
  subject: string;
  html?: string;
  text?: string;
}

export interface SendEmailBinding {
  send(message: CloudflareEmailMessage): Promise<void>;
}

export interface Env {
  DB: D1Database;
  STORAGE: R2Bucket;
  REMINDER_SCHEDULER: DurableObjectNamespace;
  ASSETS: Fetcher;

  // Cloudflare Email Service binding (replaces Resend)
  SEND_EMAIL: SendEmailBinding;

  // Environment variables
  ENVIRONMENT: string;
  FRONTEND_URL: string;
  API_URL: string;
  FROM_EMAIL: string;

  // Cloudflare Access (replaces hand-rolled auth)
  CF_ACCESS_TEAM_NAME: string;
  CF_ACCESS_AUD: string;

  // Secrets (set via wrangler secret)
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;

  // Cloudflare Browser Rendering
  CF_ACCOUNT_ID: string;
  CF_API_TOKEN: string;
}

export interface Variables {
  requestId: string;
  user?: User;
  userId?: string;
}

export type AppContext = Context<{ Bindings: Env; Variables: Variables }>;

export interface RateLimitState {
  count: number;
  reset_at: number;
}

export interface StructuredLog {
  level: 'debug' | 'info' | 'warn' | 'error';
  message: string;
  requestId?: string;
  userId?: string;
  duration?: number;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
  [key: string]: unknown;
}
