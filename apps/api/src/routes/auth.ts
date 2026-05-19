import { Hono } from 'hono';
import type { Env, Variables } from '../types';
import { authMiddleware } from '../middleware/auth';

const auth = new Hono<{ Bindings: Env; Variables: Variables }>();

/**
 * Get the current user.
 *
 * Authentication is handled by Cloudflare Access at the edge; the
 * authMiddleware maps the verified Access identity to a Kivo user
 * (auto-provisioning on first sign-in).
 */
auth.get('/me', authMiddleware, async (c) => {
  const user = c.get('user');
  const requestId = c.get('requestId');

  return c.json({ data: { user }, requestId });
});

export { auth };
