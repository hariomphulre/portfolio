CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  message TEXT NOT NULL,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT contact_message_name_length CHECK (char_length(name) BETWEEN 2 AND 100),
  CONSTRAINT contact_message_email_length CHECK (char_length(email) <= 254),
  CONSTRAINT contact_message_content_length CHECK (char_length(message) BETWEEN 15 AND 3000)
);

CREATE INDEX IF NOT EXISTS contact_messages_created_at_idx
  ON contact_messages (created_at DESC);
