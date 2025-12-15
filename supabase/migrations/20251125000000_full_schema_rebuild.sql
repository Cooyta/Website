-- ===============================
-- FULL SCHEMA REBUILD v2
-- ===============================

-- EXTENSIONS
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ===============================
-- PROFILES TABLE
-- ===============================

create table if not exists public.profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    username text unique,
    display_name text,
    bio text,
    location text,
    website text,
    avatar_url text,
    user_type text,
    segment text,
    created_at timestamp with time zone default now()
);

-- ===============================
-- CATEGORIES TABLE
-- ===============================

create table if not exists public.categories (
    id uuid primary key default uuid_generate_v4(),
    name text unique not null,
    created_at timestamp with time zone default now()
);

-- ===============================
-- PRODUCTS TABLE
-- ===============================

CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- RELATIONSHIPS
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,

    -- BASIC INFO
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',

    -- CATEGORY
    category TEXT NOT NULL,
    subcategory TEXT,

    -- INVENTORY
    stock_quantity INT NOT NULL DEFAULT 0,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,

    -- PRODUCT TYPE
    type TEXT NOT NULL DEFAULT 'physical',

    -- MEDIA
    images TEXT[] DEFAULT '{}',

    -- TIMESTAMPS
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);





-- ===============================
-- POSTS TABLE
-- ===============================

create table if not exists public.posts (
    id uuid primary key default uuid_generate_v4(),
    user_id uuid references public.profiles(id) on delete cascade,
    content text,
    images text[],
    visibility text default 'public',
    type text, -- post / promotion / announcement
    created_at timestamp with time zone default now()
);

-- ===============================
-- POST COMMENTS TABLE
-- ===============================

create table if not exists public.post_comments (
    id uuid primary key default uuid_generate_v4(),
    post_id uuid references public.posts(id) on delete cascade,
    user_id uuid references public.profiles(id) on delete cascade,
    content text not null,
    created_at timestamp with time zone default now()
);

-- ===============================
-- POST LIKES TABLE
-- ===============================

create table if not exists public.post_likes (
    id uuid primary key default uuid_generate_v4(),
    post_id uuid references public.posts(id) on delete cascade,
    user_id uuid references public.profiles(id) on delete cascade,
    created_at timestamp with time zone default now(),
    unique(post_id, user_id)
);

-- ===============================
-- POST SHARES TABLE
-- ===============================

create table if not exists public.post_shares (
    id uuid primary key default uuid_generate_v4(),
    post_id uuid references public.posts(id) on delete cascade,
    user_id uuid references public.profiles(id) on delete cascade,
    created_at timestamp with time zone default now()
);

-- ===============================
-- CONVERSATIONS TABLE
-- ===============================

create table if not exists public.conversations (
    id uuid primary key default uuid_generate_v4(),
    participant_one uuid references public.profiles(id) on delete cascade,
    participant_two uuid references public.profiles(id) on delete cascade,
    created_at timestamp with time zone default now()
);

-- ===============================
-- MESSAGES TABLE
-- ===============================

create table if not exists public.messages (
    id uuid primary key default uuid_generate_v4(),
    conversation_id uuid references public.conversations(id) on delete cascade,
    sender_id uuid references public.profiles(id) on delete cascade,
    content text not null,
    created_at timestamp with time zone default now()
);

-- ===============================
-- NOTIFICATIONS TABLE
-- ===============================

create table if not exists public.notifications (
    id uuid primary key default uuid_generate_v4(),
    user_id uuid references public.profiles(id) on delete cascade,
    type text,
    message text,
    link text,
    read boolean default false,
    created_at timestamp with time zone default now()
);

-- ===============================
-- FOLLOWS TABLE
-- ===============================

create table if not exists public.follows (
    id uuid primary key default uuid_generate_v4(),
    follower_id uuid references public.profiles(id) on delete cascade,
    following_id uuid references public.profiles(id) on delete cascade,
    created_at timestamp with time zone default now(),
    unique(follower_id, following_id)
);

-- DONE
