-- Webhook event dedupe table. Stripe can legitimately deliver the same
-- event multiple times; persisting event.id lets the webhook handler
-- short-circuit on duplicates and keep the paid-state transition
-- idempotent.
CREATE TABLE IF NOT EXISTS processed_webhook_events (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL
);
