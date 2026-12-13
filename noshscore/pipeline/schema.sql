-- noshscore. relational schema (PostgreSQL + PostGIS)
-- The static example build ships restaurants.json with the same field names.
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE restaurants (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                     text NOT NULL,
  slug                     text UNIQUE NOT NULL,
  description              text,
  address                  text, city text, state text, postal_code text,
  address_precision        text CHECK (address_precision IN ('street','street-approx','neighborhood')),
  latitude                 double precision NOT NULL,
  longitude                double precision NOT NULL,
  geom                     geography(Point,4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(longitude, latitude),4326)::geography) STORED,
  region                   text NOT NULL, neighborhood text,
  cuisine_types            text[] NOT NULL DEFAULT '{}',
  restaurant_type          text,
  kosher_category          text CHECK (kosher_category IN ('meat','dairy','pareve','unknown')),
  kosher_category_basis    text,
  kosher_certification     text,
  certification_status     text CHECK (certification_status IN ('verified','reported-by-listing','unverified','conflict','expired')),
  certification_source     text,
  certification_last_verified date,
  official_noshscore       numeric(3,1) CHECK (official_noshscore BETWEEN 0 AND 10),  -- NULL = not yet rated
  official_review          text,
  community_rating         numeric(2,1), community_review_count int NOT NULL DEFAULT 0,
  external_rating          numeric(3,1), external_rating_provider text, external_rating_scale numeric(3,1), external_rating_source text,
  price_range              text, price_level smallint, price_basis text, average_meal_cost text,
  opening_hours            jsonb, opening_hours_source text, timezone text NOT NULL DEFAULT 'America/New_York',
  website_url text, menu_url text, phone text,
  images                   jsonb NOT NULL DEFAULT '[]', image_credits text,
  dietary_attributes       text[] NOT NULL DEFAULT '{}', accessibility_attributes text[] NOT NULL DEFAULT '{}',
  takeout_available boolean, delivery_available boolean, reservations_available boolean, shabbat_food_available text,
  dna_fancy smallint, dna_adventure smallint, dna_budget smallint, dna_energy smallint, dna_fusion smallint,
  dna_confidence           text,
  dna_attribute_sources    jsonb NOT NULL DEFAULT '[]',
  data_sources             jsonb NOT NULL DEFAULT '[]',
  data_conflicts           jsonb NOT NULL DEFAULT '[]',
  last_verified            timestamptz,
  last_updated             timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX restaurants_geom_idx ON restaurants USING gist (geom);
CREATE INDEX restaurants_region_idx ON restaurants (region, neighborhood);

CREATE TABLE data_sources (id serial PRIMARY KEY, name text NOT NULL, url text, license text, access_method text, terms_notes text, last_fetched timestamptz);
CREATE TABLE restaurant_sources (restaurant_id uuid REFERENCES restaurants ON DELETE CASCADE, source_id int REFERENCES data_sources, external_id text, fetched_at timestamptz, PRIMARY KEY (restaurant_id, source_id));
CREATE TABLE certification_records (id serial PRIMARY KEY, restaurant_id uuid REFERENCES restaurants ON DELETE CASCADE, agency text NOT NULL, status text NOT NULL, source_url text, verified_by uuid, verified_at timestamptz, expires_at date, notes text);
CREATE TABLE attribute_verifications (id serial PRIMARY KEY, restaurant_id uuid REFERENCES restaurants ON DELETE CASCADE, field text NOT NULL, old_value jsonb, new_value jsonb, evidence text, confidence text, method text CHECK (method IN ('manual','import','ai-estimate')), reviewer uuid, created_at timestamptz DEFAULT now());
CREATE TABLE ingestion_logs (id serial PRIMARY KEY, source_id int REFERENCES data_sources, started_at timestamptz, finished_at timestamptz, inserted int, updated int, skipped int, conflicts int, log jsonb);

CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE, display_name text, role text NOT NULL DEFAULT 'member' CHECK (role IN ('member','moderator','reviewer','admin')), created_at timestamptz DEFAULT now());
CREATE TABLE user_preferences (user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE, dna smallint[5], weights numeric[5], filters jsonb, updated_at timestamptz DEFAULT now());
CREATE TABLE saved_restaurants (user_id uuid REFERENCES users ON DELETE CASCADE, restaurant_id uuid REFERENCES restaurants ON DELETE CASCADE, visited boolean DEFAULT false, note text, created_at timestamptz DEFAULT now(), PRIMARY KEY (user_id, restaurant_id));
CREATE TABLE saved_trails (user_id uuid REFERENCES users ON DELETE CASCADE, trail_slug text, created_at timestamptz DEFAULT now(), PRIMARY KEY (user_id, trail_slug));
CREATE TABLE reviews (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), restaurant_id uuid REFERENCES restaurants ON DELETE CASCADE, user_id uuid REFERENCES users ON DELETE SET NULL, kind text NOT NULL CHECK (kind IN ('official','community')), rating numeric(3,1), body text, visit_date date, photos jsonb DEFAULT '[]', status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','published','rejected','removed')), created_at timestamptz DEFAULT now(), updated_at timestamptz);
CREATE TABLE review_reports (id serial PRIMARY KEY, review_id uuid REFERENCES reviews ON DELETE CASCADE, reporter uuid REFERENCES users, reason text, created_at timestamptz DEFAULT now(), resolved_at timestamptz);
CREATE TABLE archetypes (id text PRIMARY KEY, name text NOT NULL, profile smallint[5] NOT NULL, quote text, image text);
CREATE TABLE collections (slug text PRIMARY KEY, title text NOT NULL, blurb text, rule jsonb, restaurant_ids uuid[], published boolean DEFAULT false);
CREATE TABLE trails (slug text PRIMARY KEY, title text NOT NULL, area text, blurb text, stops uuid[] NOT NULL, notes text[], published boolean DEFAULT false);
CREATE TABLE change_history (id bigserial PRIMARY KEY, table_name text, row_id text, changed_by uuid, diff jsonb, changed_at timestamptz DEFAULT now());
