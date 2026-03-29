import express from 'express';
import cors from 'cors';
import pool from './db.js'; // your PostgreSQL connection

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Middleware
app.use(cors()); // allows frontend to talk to backend
app.use(express.json()); // allows sending JSON

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

const parsePositiveInt = (value, fallback, max = 100) => {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return fallback;
  }

  return Math.min(parsed, max);
};

const requireAuth = async (req, res, next) => {
  try {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      return res.status(500).json({ error: 'Backend auth is not configured' });
    }

    const authorization = req.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authorization header is required' });
    }

    const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: authorization,
      },
    });

    if (!response.ok) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    req.authUser = await response.json();
    next();
  } catch (error) {
    console.error('[Auth] Verification error:', error);
    res.status(500).json({ error: 'Failed to verify session' });
  }
};

const ensureNotificationAccess = async (req, res, next) => {
  const { userId } = req.params;
  const authUserId = req.authUser?.id;

  if (!authUserId) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (authUserId === userId) {
    return next();
  }

  try {
    const { rows } = await pool.query(
      'SELECT role FROM profiles WHERE id = $1 LIMIT 1',
      [authUserId]
    );

    if (rows[0]?.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    next();
  } catch (error) {
    console.error('[Auth] Failed to authorize notification access:', error);
    res.status(500).json({ error: 'Authorization check failed' });
  }
};

// Health check route
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'healthy',
      timestamp: result.rows[0].now,
      version: '1.0.0'
    });
  } catch (err) {
    console.error('[Health Check] Database error:', err);
    res.status(500).json({ 
      status: 'unhealthy',
      error: 'Database connection failed',
      timestamp: new Date().toISOString()
    });
  }
});

// Test route (legacy)
app.get('/api/time', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ time: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Products endpoints
app.get('/api/products', async (req, res) => {
  try {
    const { category, status = 'active' } = req.query;
    const limit = parsePositiveInt(req.query.limit, 20);
    const offset = parsePositiveInt(req.query.offset, 0, 10000);
    
    let query = `
      SELECT p.*, pr.username as seller_username, pr.display_name as seller_name
      FROM products p
      LEFT JOIN profiles pr ON p.seller_id = pr.id
      WHERE p.status = $1
    `;
    const params = [status];
    
    if (category) {
      query += ` AND p.category_path::text LIKE $${params.length + 1}`;
      params.push(`%${category}%`);
    }
    
    query += ` ORDER BY p.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    res.json({ products: result.rows, count: result.rows.length });
  } catch (err) {
    console.error('[Products] Error:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT p.*, pr.username as seller_username, pr.display_name as seller_name
      FROM products p
      LEFT JOIN profiles pr ON p.seller_id = pr.id
      WHERE p.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ product: result.rows[0] });
  } catch (err) {
    console.error('[Product] Error:', err);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Profiles endpoints
app.get('/api/profiles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT
        id,
        username,
        display_name,
        avatar_url,
        bio,
        location,
        website,
        seller_verified,
        seller_rating,
        is_seller,
        created_at
      FROM profiles
      WHERE id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json({ profile: result.rows[0] });
  } catch (err) {
    console.error('[Profile] Error:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Categories endpoints
app.get('/api/categories', async (req, res) => {
  try {
    const { level, parent_id } = req.query;
    
    let query = 'SELECT * FROM categories WHERE is_active = true';
    const params = [];
    
    if (level) {
      query += ` AND level = $${params.length + 1}`;
      params.push(parsePositiveInt(level, 0, 10));
    }
    
    if (parent_id) {
      query += ` AND parent_id = $${params.length + 1}`;
      params.push(parent_id);
    }
    
    query += ' ORDER BY sort_order ASC, name ASC';
    
    const result = await pool.query(query, params);
    res.json({ categories: result.rows });
  } catch (err) {
    console.error('[Categories] Error:', err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Posts/Feed endpoints
app.get('/api/posts', async (req, res) => {
  try {
    const { user_id } = req.query;
    const limit = parsePositiveInt(req.query.limit, 20);
    const offset = parsePositiveInt(req.query.offset, 0, 10000);
    
    let query = `
      SELECT p.*, pr.username, pr.display_name, pr.avatar_url
      FROM posts p
      LEFT JOIN profiles pr ON p.user_id = pr.id
      WHERE p.visibility = 'public' AND p.deleted_at IS NULL
    `;
    const params = [];
    
    if (user_id) {
      query += ` AND p.user_id = $${params.length + 1}`;
      params.push(user_id);
    }
    
    query += ` ORDER BY p.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    res.json({ posts: result.rows, count: result.rows.length });
  } catch (err) {
    console.error('[Posts] Error:', err);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Notifications endpoints
app.get('/api/notifications/:userId', requireAuth, ensureNotificationAccess, async (req, res) => {
  try {
    const { userId } = req.params;
    const limit = parsePositiveInt(req.query.limit, 20);
    const offset = parsePositiveInt(req.query.offset, 0, 10000);
    
    const result = await pool.query(`
      SELECT * FROM notifications 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `, [userId, limit, offset]);
    
    res.json({ notifications: result.rows });
  } catch (err) {
    console.error('[Notifications] Error:', err);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Platform stats endpoint
app.get('/api/stats/platform', async (req, res) => {
  try {
    const [products, sellers, auctions, purchases] = await Promise.all([
      pool.query("SELECT COUNT(*) as count FROM products WHERE status = 'active'"),
      pool.query("SELECT COUNT(*) as count FROM profiles WHERE is_seller = true"),
      pool.query("SELECT COUNT(*) as count FROM auctions WHERE status = 'active' AND end_time > NOW()"),
      pool.query("SELECT COUNT(*) as count FROM orders WHERE created_at > NOW() - INTERVAL '24 hours'")
    ]);
    
    res.json({
      totalProducts: parseInt(products.rows[0].count),
      totalSellers: parseInt(sellers.rows[0].count),
      activeAuctions: parseInt(auctions.rows[0].count),
      purchasesLast24h: parseInt(purchases.rows[0].count)
    });
  } catch (err) {
    console.error('[Stats] Error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// Search endpoint
app.get('/api/search', async (req, res) => {
  try {
    const { q, type = 'products' } = req.query;
    const limit = parsePositiveInt(req.query.limit, 20);
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters' });
    }
    
    let results = [];
    
    if (type === 'products' || type === 'all') {
      const productResults = await pool.query(`
        SELECT id, title, price, images, 'product' as type
        FROM products 
        WHERE status = 'active' 
        AND (title ILIKE $1 OR description ILIKE $1)
        LIMIT $2
      `, [`%${q}%`, limit]);
      
      results = [...results, ...productResults.rows];
    }
    
    if (type === 'profiles' || type === 'all') {
      const profileResults = await pool.query(`
        SELECT id, username, display_name, avatar_url, 'profile' as type
        FROM profiles 
        WHERE username ILIKE $1 OR display_name ILIKE $1
        LIMIT $2
      `, [`%${q}%`, limit]);
      
      results = [...results, ...profileResults.rows];
    }
    
    res.json({ results, count: results.length });
  } catch (err) {
    console.error('[Search] Error:', err);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Server] Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  GET /api/health - Health check');
  console.log('  GET /api/time - Server time');
  console.log('  GET /api/products - List products');
  console.log('  GET /api/products/:id - Get product');
  console.log('  GET /api/profiles/:id - Get profile');
  console.log('  GET /api/categories - List categories');
  console.log('  GET /api/posts - List posts');
  console.log('  GET /api/notifications/:userId - Get notifications (auth required)');
  console.log('  GET /api/stats/platform - Platform statistics');
  console.log('  GET /api/search - Search');
});
