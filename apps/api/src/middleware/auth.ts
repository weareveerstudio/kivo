import { createMiddleware } from 'hono/factory';
import { cloudflareAccess } from '@hono/cloudflare-access';
import type { Env, Variables } from '../types';
import { generateUUID } from '../utils/crypto';
import { AuthenticationError } from '../utils/errors';
import type { User } from '@kivo/shared';

/**
 * Look up the Kivo user for an Access-authenticated email, creating the
 * user and their default settings on first sign-in (auto-provisioning).
 */
async function provisionUser(env: Env, email: string): Promise<User> {
  const existing = await env.DB.prepare(
    'SELECT id, email, name, created_at, updated_at FROM users WHERE email = ?'
  )
    .bind(email)
    .first<User>();

  if (existing) {
    return existing;
  }

  const userId = generateUUID();
  const name = email.split('@')[0];
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO users (id, email, name, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?)`
  )
    .bind(userId, email, name, now, now)
    .run();

  const settingsId = generateUUID();
  await env.DB.prepare(
    `INSERT INTO settings (id, user_id, default_currency, default_payment_terms, timezone, invoice_prefix, next_invoice_number, created_at, updated_at)
     VALUES (?, ?, 'USD', 'net_30', 'Europe/Amsterdam', 'INV', 1, ?, ?)`
  )
    .bind(settingsId, userId, now, now)
    .run();

  return { id: userId, email, name, created_at: now, updated_at: now } as User;
}

/**
 * Authenticate the request via Cloudflare Access, then map the verified
 * Access identity to a Kivo user (provisioning one if needed).
 */
// Reject deploys that left placeholder Access config in place. Without
// a non-empty AUD the @hono/cloudflare-access library skips audience
// validation, so any valid Access JWT from the same team — including
// from a different Access application in the same Cloudflare org —
// would be accepted. Fail closed.
function assertAccessConfig(env: Env): void {
  const team = env.CF_ACCESS_TEAM_NAME;
  const aud = env.CF_ACCESS_AUD;

  if (!team || team === 'your-team-name') {
    throw new AuthenticationError('Cloudflare Access team name is not configured');
  }
  if (!aud || aud === 'your-access-application-aud-tag') {
    throw new AuthenticationError('Cloudflare Access AUD is not configured');
  }
}

export const authMiddleware = createMiddleware<{
  Bindings: Env;
  Variables: Variables;
}>(async (c, next) => {
  assertAccessConfig(c.env);
  const access = cloudflareAccess(c.env.CF_ACCESS_TEAM_NAME, c.env.CF_ACCESS_AUD);

  return access(c, async () => {
    const payload = c.get('accessPayload');
    const email = payload?.email;

    if (!email) {
      throw new AuthenticationError('Access token has no email identity');
    }

    const user = await provisionUser(c.env, email);

    c.set('user', user);
    c.set('userId', user.id);

    await next();
  });
});
