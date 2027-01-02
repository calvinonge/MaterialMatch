-- A signed-in buyer can bookmark an example. It is never a reservable listing.
CREATE TABLE sample_saves (
  buyer TEXT NOT NULL,
  sample TEXT NOT NULL CHECK (sample LIKE 'sample-%'),
  PRIMARY KEY (buyer, sample)
) STRICT;
