-- Search analytics table
CREATE TABLE search_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  query text NOT NULL,
  type text DEFAULT 'all' CHECK (type IN ('all', 'products', 'posts', 'users')),
  results_count integer DEFAULT 0,
  user_id uuid REFERENCES profiles(id),
  ip_address inet,
  user_agent text,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX search_analytics_query_idx ON search_analytics(query);
CREATE INDEX search_analytics_type_idx ON search_analytics(type);
CREATE INDEX search_analytics_created_at_idx ON search_analytics(created_at DESC);

-- Popular searches view
CREATE VIEW popular_searches AS
SELECT
  query,
  type,
  COUNT(*) as search_count,
  MAX(created_at) as last_searched
FROM search_analytics
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY query, type
ORDER BY search_count DESC, last_searched DESC;