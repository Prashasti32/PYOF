CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  age INT,
  education TEXT NOT NULL,
  state TEXT NOT NULL,
  devices TEXT[] NOT NULL DEFAULT '{}',
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en','hi')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS opportunities (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL,
  eligibility TEXT NOT NULL DEFAULT '',
  reward TEXT NOT NULL DEFAULT '',
  payout_method TEXT NOT NULL DEFAULT '',
  min_age INT,
  max_age INT,
  education TEXT[] NOT NULL DEFAULT '{}',   -- khaali = sabke liye
  states TEXT[] NOT NULL DEFAULT '{}',      -- khaali = poore India ke liye
  devices TEXT[] NOT NULL DEFAULT '{}',
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en','hi')),     -- khaali = kisi bhi device par
  deadline DATE,
  verified_on DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'active',    -- active | hidden | dead
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (title, link)
);
CREATE TABLE IF NOT EXISTS bookmarks (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opp_id INT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, opp_id)
);
CREATE TABLE IF NOT EXISTS opportunity_votes (
                                                 user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opp_id INT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    useful BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, opp_id)
    );
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  opp_id INT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  resolved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS language TEXT NOT NULL DEFAULT 'en';
