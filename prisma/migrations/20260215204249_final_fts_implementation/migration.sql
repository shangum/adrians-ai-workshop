-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "search_vector" tsvector;

-- AlterTable
ALTER TABLE "Note" ADD COLUMN     "search_vector" tsvector;

-- CreateIndex
CREATE INDEX "Client_search_vector_idx" ON "Client" USING GIN ("search_vector");

-- CreateIndex
CREATE INDEX "Note_search_vector_idx" ON "Note" USING GIN ("search_vector");

-- Drop existing triggers and functions if they exist
DROP TRIGGER IF EXISTS client_search_vector_trigger ON "Client";
DROP FUNCTION IF EXISTS client_search_vector_update();
DROP TRIGGER IF EXISTS note_search_vector_trigger ON "Note";
DROP FUNCTION IF EXISTS note_search_vector_update();

-- Create function to update search_vector for Client
CREATE OR REPLACE FUNCTION client_search_vector_update() RETURNS trigger AS $$
BEGIN
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.email, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new."taxId", '')), 'C');
  RETURN new;
END
$$ LANGUAGE plpgsql;

-- Create trigger for Client
CREATE TRIGGER client_search_vector_trigger
BEFORE INSERT OR UPDATE ON "Client"
FOR EACH ROW EXECUTE FUNCTION client_search_vector_update();

-- Create function to update search_vector for Note
CREATE OR REPLACE FUNCTION note_search_vector_update() RETURNS trigger AS $$
BEGIN
  new.search_vector :=
    setweight(to_tsvector('english', coalesce(new.content, '')), 'A');
  RETURN new;
END
$$ LANGUAGE plpgsql;

-- Create trigger for Note
CREATE TRIGGER note_search_vector_trigger
BEFORE INSERT OR UPDATE ON "Note"
FOR EACH ROW EXECUTE FUNCTION note_search_vector_update();

-- Initialize existing data
UPDATE "Client" SET search_vector = 
  setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
  setweight(to_tsvector('english', coalesce(email, '')), 'B') ||
  setweight(to_tsvector('english', coalesce("taxId", '')), 'C');

UPDATE "Note" SET search_vector = 
  setweight(to_tsvector('english', coalesce(content, '')), 'A');
