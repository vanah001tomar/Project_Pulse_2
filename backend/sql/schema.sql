-- THEMES
CREATE TABLE IF NOT EXISTS themes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Planned',
  owner VARCHAR(120),
  color VARCHAR(20) NOT NULL DEFAULT '#6366f1',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT themes_status_check
    CHECK (status IN ('Planned', 'In Progress', 'Done'))
);

-- EPICS
CREATE TABLE IF NOT EXISTS epics (
  id SERIAL PRIMARY KEY,
  theme_id INTEGER NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Planned',
  start_date DATE,
  target_date DATE,
  owner VARCHAR(120),
  business_value INTEGER NOT NULL DEFAULT 5,
  time_criticality INTEGER NOT NULL DEFAULT 5,
  risk_reduction INTEGER NOT NULL DEFAULT 5,
  effort INTEGER NOT NULL DEFAULT 5,
  wsjf_score NUMERIC(6, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT epics_status_check
    CHECK (status IN ('Planned', 'In Progress', 'Done')),
  CONSTRAINT epics_business_value_check
    CHECK (business_value BETWEEN 1 AND 10),
  CONSTRAINT epics_time_criticality_check
    CHECK (time_criticality BETWEEN 1 AND 10),
  CONSTRAINT epics_risk_reduction_check
    CHECK (risk_reduction BETWEEN 1 AND 10),
  CONSTRAINT epics_effort_check
    CHECK (effort BETWEEN 1 AND 10),
  CONSTRAINT fk_epics_theme
    FOREIGN KEY (theme_id)
    REFERENCES themes (id)
    ON DELETE CASCADE
);

-- FEATURES
CREATE TABLE IF NOT EXISTS features (
  id SERIAL PRIMARY KEY,
  epic_id INTEGER NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  status VARCHAR(40) NOT NULL DEFAULT 'Planned',
  start_date DATE,
  target_date DATE,
  completed_date DATE,
  owner VARCHAR(120),
  business_value INTEGER NOT NULL DEFAULT 5,
  time_criticality INTEGER NOT NULL DEFAULT 5,
  risk_reduction INTEGER NOT NULL DEFAULT 5,
  effort INTEGER NOT NULL DEFAULT 3,
  wsjf_score NUMERIC(6, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT features_status_check
    CHECK (status IN ('Planned', 'In Progress', 'Done')),
  CONSTRAINT features_business_value_check
    CHECK (business_value BETWEEN 1 AND 10),
  CONSTRAINT features_time_criticality_check
    CHECK (time_criticality BETWEEN 1 AND 10),
  CONSTRAINT features_risk_reduction_check
    CHECK (risk_reduction BETWEEN 1 AND 10),
  CONSTRAINT features_effort_check
    CHECK (effort BETWEEN 1 AND 10),
  CONSTRAINT fk_features_epic
    FOREIGN KEY (epic_id)
    REFERENCES epics (id)
    ON DELETE CASCADE
);

-- FEATURE DEPENDENCIES
CREATE TABLE IF NOT EXISTS feature_dependencies (
  feature_id INTEGER NOT NULL,
  blocker_id INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  PRIMARY KEY (feature_id, blocker_id),
  CONSTRAINT fk_feature_dependencies_feature
    FOREIGN KEY (feature_id)
    REFERENCES features (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_feature_dependencies_blocker
    FOREIGN KEY (blocker_id)
    REFERENCES features (id)
    ON DELETE CASCADE,
  CONSTRAINT feature_dependencies_not_self
    CHECK (feature_id <> blocker_id)
);

-- EPIC NOTES
CREATE TABLE IF NOT EXISTS epic_notes (
  id SERIAL PRIMARY KEY,
  epic_id INTEGER NOT NULL,
  title VARCHAR(200) NOT NULL,
  detail TEXT NOT NULL,
  category VARCHAR(40) NOT NULL DEFAULT 'Note',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_epic_notes_epic
    FOREIGN KEY (epic_id)
    REFERENCES epics (id)
    ON DELETE CASCADE
);

-- EPIC SUGGESTIONS
CREATE TABLE IF NOT EXISTS epic_suggestions (
  id SERIAL PRIMARY KEY,
  epic_id INTEGER NOT NULL,
  title VARCHAR(200) NOT NULL,
  detail TEXT,
  category VARCHAR(40) NOT NULL DEFAULT 'Other',
  like_count INTEGER NOT NULL DEFAULT 0,
  liked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_epic_suggestions_epic
    FOREIGN KEY (epic_id)
    REFERENCES epics (id)
    ON DELETE CASCADE
);

-- ACTIVITY
CREATE TABLE IF NOT EXISTS activity (
  id SERIAL PRIMARY KEY,
  epic_id INTEGER,
  entity_type VARCHAR(40) NOT NULL,
  entity_id INTEGER,
  message TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT fk_activity_epic
    FOREIGN KEY (epic_id)
    REFERENCES epics (id)
    ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_epics_theme_id ON epics (theme_id);
CREATE INDEX IF NOT EXISTS idx_features_epic_id ON features (epic_id);
CREATE INDEX IF NOT EXISTS idx_feature_dependencies_feature ON feature_dependencies (feature_id);
CREATE INDEX IF NOT EXISTS idx_feature_dependencies_blocker ON feature_dependencies (blocker_id);
CREATE INDEX IF NOT EXISTS idx_epic_notes_epic_id ON epic_notes (epic_id);
CREATE INDEX IF NOT EXISTS idx_epic_suggestions_epic_id ON epic_suggestions (epic_id);
CREATE INDEX IF NOT EXISTS idx_activity_epic_id ON activity (epic_id);
