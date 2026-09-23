CREATE TABLE IF NOT EXISTS ai_cert_progress (
  client_id text PRIMARY KEY CHECK (char_length(client_id) BETWEEN 16 AND 128),
  progress jsonb NOT NULL CHECK (jsonb_typeof(progress) = 'object'),
  revision integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
