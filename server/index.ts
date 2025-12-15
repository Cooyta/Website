// server/index.ts
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ---- Supabase client ----
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE!,
  { auth: { persistSession: false } }
);

// ---------------------------
// GET ALL POSTS (Homepage / Feed)
// ---------------------------
app.get("/api/posts", async (req, res) => {
  const { data, error } = await supabase
    .from("posts")
    .select("*, profiles(*)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return res.status(500).json({ error: error.message });

  res.json(data);
});

// ---------------------------
// CREATE POST
// ---------------------------
app.post("/api/post/create", async (req, res) => {
  const { user_id, content, type = "text", visibility = "public", images = [] } = req.body;

  if (!user_id) {
    return res.status(400).json({ error: "user_id is required" });
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      user_id,
      content,
      type,
      visibility,
      images
    })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  res.json(data);
});

// ---------------------------
// GET POSTS BY PROFILE
// ---------------------------
app.get("/api/profile/:id/posts", async (req, res) => {
  const profileId = req.params.id;

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("user_id", profileId)
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });

  res.json(data);
});

// ---------------------------
// RUN SERVER
// ---------------------------
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`🚀 API server running on http://localhost:${PORT}`);
});
