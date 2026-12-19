CREATE OR REPLACE FUNCTION set_updated() RETURNS trigger AS $$
BEGIN
  NEW.updated = now();
RETURN NEW;
END;
$$ LANGUAGE plpgsql;
