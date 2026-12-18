-- Review invites: one per client. The token is the secret part of the link you send.
CREATE TABLE invites (
  token       TEXT PRIMARY KEY,
  project     TEXT NOT NULL,
  client_name TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  used_at     TEXT
);

-- Published reviews. Each invite can create at most one review (UNIQUE invite_token).
CREATE TABLE reviews (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  project      TEXT NOT NULL,
  name         TEXT NOT NULL,
  role         TEXT NOT NULL DEFAULT '',
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text         TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  invite_token TEXT NOT NULL UNIQUE REFERENCES invites(token)
);

CREATE INDEX reviews_project ON reviews (project, created_at);
