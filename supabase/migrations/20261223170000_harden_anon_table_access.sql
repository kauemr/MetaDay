-- Defense in depth: MetaDay requires a signed-in account for all app data.
-- RLS remains enabled; remove direct table privileges from unauthenticated clients.
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon;
