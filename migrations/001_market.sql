CREATE TABLE suppliers (
  owner TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  instructions TEXT NOT NULL
) STRICT;

-- Public material attributes are a typed JSON document. Mutable stock, money,
-- ownership and reservation state are relational and constrained separately.
CREATE TABLE listings (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL REFERENCES suppliers(owner),
  material TEXT NOT NULL CHECK (json_valid(material)),
  price INTEGER NOT NULL CHECK (price > 0),
  stock INTEGER NOT NULL CHECK (stock >= 0),
  paused INTEGER NOT NULL DEFAULT 0 CHECK (paused IN (0,1)),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  created TEXT NOT NULL
) STRICT;
CREATE INDEX listings_owner ON listings(owner);

CREATE TABLE photos (
  url TEXT PRIMARY KEY,
  owner TEXT NOT NULL
) STRICT;

CREATE TABLE saves (
  buyer TEXT NOT NULL,
  listing TEXT NOT NULL REFERENCES listings(id),
  PRIMARY KEY (buyer, listing)
) STRICT;

CREATE TABLE pickups (
  id TEXT PRIMARY KEY,
  listing TEXT NOT NULL REFERENCES listings(id),
  buyer TEXT NOT NULL,
  request_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending','accepted','declined','cancelled','expired','collected','no-show')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price INTEGER NOT NULL CHECK (price > 0),
  currency TEXT NOT NULL,
  starts TEXT NOT NULL,
  ends TEXT NOT NULL CHECK (ends > starts),
  expires TEXT NOT NULL CHECK (expires <= starts),
  terms TEXT NOT NULL CHECK (json_valid(terms)),
  instructions TEXT NOT NULL,
  created TEXT NOT NULL CHECK (created < expires),
  changed TEXT NOT NULL,
  UNIQUE (buyer, request_id)
) STRICT;
CREATE INDEX pickups_listing ON pickups(listing,status);
CREATE INDEX pickups_expiry ON pickups(expires) WHERE status = 'pending';

-- Stock is physical inventory. A live request is counted exactly once here,
-- and ceases to reserve stock as soon as it leaves these two states.
CREATE VIEW inventory AS
SELECT l.*, s.name AS supplier, s.area,
       COALESCE((SELECT sum(p.quantity) FROM pickups p
                 WHERE p.listing=l.id AND p.status IN ('pending','accepted')), 0) AS held
FROM listings l JOIN suppliers s ON s.owner=l.owner;
