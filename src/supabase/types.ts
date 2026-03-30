export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          activity_type: string
          created_at: string | null
          id: string
          metadata: Json | null
          target_id: string | null
          target_type: string | null
          user_id: string
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_type?: string | null
          user_id: string
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_campaigns: {
        Row: {
          advertiser_id: string
          bid_amount: number
          bid_type: string | null
          budget_daily: number | null
          budget_spent: number | null
          budget_total: number
          created_at: string | null
          end_date: string | null
          id: string
          name: string
          start_date: string | null
          status: string | null
          targeting: Json | null
          type: string
          updated_at: string | null
        }
        Insert: {
          advertiser_id: string
          bid_amount: number
          bid_type?: string | null
          budget_daily?: number | null
          budget_spent?: number | null
          budget_total: number
          created_at?: string | null
          end_date?: string | null
          id?: string
          name: string
          start_date?: string | null
          status?: string | null
          targeting?: Json | null
          type: string
          updated_at?: string | null
        }
        Update: {
          advertiser_id?: string
          bid_amount?: number
          bid_type?: string | null
          budget_daily?: number | null
          budget_spent?: number | null
          budget_total?: number
          created_at?: string | null
          end_date?: string | null
          id?: string
          name?: string
          start_date?: string | null
          status?: string | null
          targeting?: Json | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_campaigns_advertiser_id_fkey"
            columns: ["advertiser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_creatives: {
        Row: {
          campaign_id: string
          content: Json
          created_at: string | null
          dimensions: string | null
          id: string
          name: string
          rejection_reason: string | null
          status: string | null
          type: string
        }
        Insert: {
          campaign_id: string
          content: Json
          created_at?: string | null
          dimensions?: string | null
          id?: string
          name: string
          rejection_reason?: string | null
          status?: string | null
          type: string
        }
        Update: {
          campaign_id?: string
          content?: Json
          created_at?: string | null
          dimensions?: string | null
          id?: string
          name?: string
          rejection_reason?: string | null
          status?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_creatives_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_impressions: {
        Row: {
          campaign_id: string
          click_time: string | null
          clicked: boolean | null
          cost: number | null
          created_at: string | null
          creative_id: string
          device_type: string | null
          id: string
          page_url: string | null
          placement_id: string | null
          session_id: string | null
          user_id_hash: string | null
        }
        Insert: {
          campaign_id: string
          click_time?: string | null
          clicked?: boolean | null
          cost?: number | null
          created_at?: string | null
          creative_id: string
          device_type?: string | null
          id?: string
          page_url?: string | null
          placement_id?: string | null
          session_id?: string | null
          user_id_hash?: string | null
        }
        Update: {
          campaign_id?: string
          click_time?: string | null
          clicked?: boolean | null
          cost?: number | null
          created_at?: string | null
          creative_id?: string
          device_type?: string | null
          id?: string
          page_url?: string | null
          placement_id?: string | null
          session_id?: string | null
          user_id_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_impressions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_impressions_creative_id_fkey"
            columns: ["creative_id"]
            isOneToOne: false
            referencedRelation: "ad_creatives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_impressions_placement_id_fkey"
            columns: ["placement_id"]
            isOneToOne: false
            referencedRelation: "ad_placements"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_placements: {
        Row: {
          created_at: string | null
          description: string | null
          dimensions: string
          id: string
          is_active: boolean | null
          location: string
          name: string
          price_cpm: number | null
          slug: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          dimensions: string
          id?: string
          is_active?: boolean | null
          location: string
          name: string
          price_cpm?: number | null
          slug: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          dimensions?: string
          id?: string
          is_active?: boolean | null
          location?: string
          name?: string
          price_cpm?: number | null
          slug?: string
        }
        Relationships: []
      }
      admin_actions: {
        Row: {
          action_type: string
          admin_id: string
          created_at: string | null
          details: Json | null
          entity_id: string
          entity_type: string
          id: string
          reason: string | null
        }
        Insert: {
          action_type: string
          admin_id: string
          created_at?: string | null
          details?: Json | null
          entity_id: string
          entity_type: string
          id?: string
          reason?: string | null
        }
        Update: {
          action_type?: string
          admin_id?: string
          created_at?: string | null
          details?: Json | null
          entity_id?: string
          entity_type?: string
          id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_actions_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_chat_sessions: {
        Row: {
          context: Json | null
          conversation_id: string
          created_at: string | null
          id: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          context?: Json | null
          conversation_id: string
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          context?: Json | null
          conversation_id?: string
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_chat_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_daily_metrics: {
        Row: {
          count: number | null
          created_at: string | null
          date: string
          event_name: string
          id: string
          metadata: Json | null
          namespace: string
          unique_sessions: number | null
          unique_users: number | null
          updated_at: string | null
        }
        Insert: {
          count?: number | null
          created_at?: string | null
          date: string
          event_name: string
          id?: string
          metadata?: Json | null
          namespace: string
          unique_sessions?: number | null
          unique_users?: number | null
          updated_at?: string | null
        }
        Update: {
          count?: number | null
          created_at?: string | null
          date?: string
          event_name?: string
          id?: string
          metadata?: Json | null
          namespace?: string
          unique_sessions?: number | null
          unique_users?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string | null
          device_type: string | null
          event_data: Json | null
          event_name: string
          id: string
          namespace: string
          page_url: string | null
          session_id: string | null
          user_id_hash: string | null
        }
        Insert: {
          created_at?: string | null
          device_type?: string | null
          event_data?: Json | null
          event_name: string
          id?: string
          namespace: string
          page_url?: string | null
          session_id?: string | null
          user_id_hash?: string | null
        }
        Update: {
          created_at?: string | null
          device_type?: string | null
          event_data?: Json | null
          event_name?: string
          id?: string
          namespace?: string
          page_url?: string | null
          session_id?: string | null
          user_id_hash?: string | null
        }
        Relationships: []
      }
      auction_bids: {
        Row: {
          amount: number
          auction_id: string
          bidder_id: string
          created_at: string | null
          id: string
          is_winning: boolean | null
        }
        Insert: {
          amount: number
          auction_id: string
          bidder_id: string
          created_at?: string | null
          id?: string
          is_winning?: boolean | null
        }
        Update: {
          amount?: number
          auction_id?: string
          bidder_id?: string
          created_at?: string | null
          id?: string
          is_winning?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "auction_bids_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_bids_bidder_id_fkey"
            columns: ["bidder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_extensions: {
        Row: {
          auction_id: string
          created_at: string | null
          extension_seconds: number
          id: string
          new_end_time: string
          original_end_time: string
          triggered_by_bid_id: string | null
        }
        Insert: {
          auction_id: string
          created_at?: string | null
          extension_seconds: number
          id?: string
          new_end_time: string
          original_end_time: string
          triggered_by_bid_id?: string | null
        }
        Update: {
          auction_id?: string
          created_at?: string | null
          extension_seconds?: number
          id?: string
          new_end_time?: string
          original_end_time?: string
          triggered_by_bid_id?: string | null
        }
        Relationships: []
      }
      auction_reports: {
        Row: {
          auction_id: string
          created_at: string | null
          description: string
          evidence_urls: string[] | null
          id: string
          report_type: string
          reporter_id: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string | null
        }
        Insert: {
          auction_id: string
          created_at?: string | null
          description: string
          evidence_urls?: string[] | null
          id?: string
          report_type: string
          reporter_id: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
        }
        Update: {
          auction_id?: string
          created_at?: string | null
          description?: string
          evidence_urls?: string[] | null
          id?: string
          report_type?: string
          reporter_id?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auction_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      auctions: {
        Row: {
          created_at: string | null
          current_price: number
          description: string | null
          end_time: string
          final_price: number | null
          id: string
          min_bid_increment: number | null
          min_increment: number | null
          product_id: string
          reserve_price: number | null
          seller_id: string
          start_time: string
          starting_price: number
          status: string | null
          title: string
          updated_at: string | null
          winner_id: string | null
        }
        Insert: {
          created_at?: string | null
          current_price: number
          description?: string | null
          end_time: string
          final_price?: number | null
          id?: string
          min_bid_increment?: number | null
          min_increment?: number | null
          product_id: string
          reserve_price?: number | null
          seller_id: string
          start_time: string
          starting_price: number
          status?: string | null
          title: string
          updated_at?: string | null
          winner_id?: string | null
        }
        Update: {
          created_at?: string | null
          current_price?: number
          description?: string | null
          end_time?: string
          final_price?: number | null
          id?: string
          min_bid_increment?: number | null
          min_increment?: number | null
          product_id?: string
          reserve_price?: number | null
          seller_id?: string
          start_time?: string
          starting_price?: number
          status?: string | null
          title?: string
          updated_at?: string | null
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auctions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auctions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auctions_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          new_values: Json | null
          old_values: Json | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bc_exchange_rates: {
        Row: {
          currency_code: string
          id: string
          last_updated: string | null
          rate_per_bc: number
        }
        Insert: {
          currency_code: string
          id?: string
          last_updated?: string | null
          rate_per_bc: number
        }
        Update: {
          currency_code?: string
          id?: string
          last_updated?: string | null
          rate_per_bc?: number
        }
        Relationships: []
      }
      bc_transactions: {
        Row: {
          amount_cents: number
          balance_after_cents: number
          balance_before_cents: number
          created_at: string | null
          description: string | null
          id: string
          metadata: Json | null
          reference_id: string | null
          reference_type: string | null
          type: string
          user_id: string
          wallet_id: string
        }
        Insert: {
          amount_cents: number
          balance_after_cents: number
          balance_before_cents: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          reference_type?: string | null
          type: string
          user_id: string
          wallet_id: string
        }
        Update: {
          amount_cents?: number
          balance_after_cents?: number
          balance_before_cents?: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          reference_type?: string | null
          type?: string
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bc_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "bc_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      bc_wallets: {
        Row: {
          balance_cents: number
          created_at: string | null
          id: string
          lifetime_earned_cents: number
          lifetime_spent_cents: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          balance_cents?: number
          created_at?: string | null
          id?: string
          lifetime_earned_cents?: number
          lifetime_spent_cents?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance_cents?: number
          created_at?: string | null
          id?: string
          lifetime_earned_cents?: number
          lifetime_spent_cents?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      bid_validations: {
        Row: {
          account_age_days: number | null
          auction_id: string
          bid_id: string | null
          bid_velocity: number | null
          bidder_id: string
          block_reason: string | null
          created_at: string | null
          device_fingerprint: string | null
          has_payment_method: boolean | null
          id: string
          ip_address: string | null
          is_blocked: boolean | null
          previous_bids_count: number | null
          previous_wins_count: number | null
          risk_factors: string[] | null
          risk_score: number | null
          unpaid_wins_count: number | null
        }
        Insert: {
          account_age_days?: number | null
          auction_id: string
          bid_id?: string | null
          bid_velocity?: number | null
          bidder_id: string
          block_reason?: string | null
          created_at?: string | null
          device_fingerprint?: string | null
          has_payment_method?: boolean | null
          id?: string
          ip_address?: string | null
          is_blocked?: boolean | null
          previous_bids_count?: number | null
          previous_wins_count?: number | null
          risk_factors?: string[] | null
          risk_score?: number | null
          unpaid_wins_count?: number | null
        }
        Update: {
          account_age_days?: number | null
          auction_id?: string
          bid_id?: string | null
          bid_velocity?: number | null
          bidder_id?: string
          block_reason?: string | null
          created_at?: string | null
          device_fingerprint?: string | null
          has_payment_method?: boolean | null
          id?: string
          ip_address?: string | null
          is_blocked?: boolean | null
          previous_bids_count?: number | null
          previous_wins_count?: number | null
          risk_factors?: string[] | null
          risk_score?: number | null
          unpaid_wins_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bid_validations_bidder_id_fkey"
            columns: ["bidder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_keywords: {
        Row: {
          category: string
          created_at: string | null
          id: string
          is_active: boolean | null
          is_regex: boolean | null
          keyword: string
          severity: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_regex?: boolean | null
          keyword: string
          severity?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_regex?: boolean | null
          keyword?: string
          severity?: string | null
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          cart_id: string
          created_at: string | null
          currency: string | null
          id: string
          product_id: string
          quantity: number
          unit_price: number
          updated_at: string | null
          variant_id: string | null
        }
        Insert: {
          cart_id: string
          created_at?: string | null
          currency?: string | null
          id?: string
          product_id: string
          quantity: number
          unit_price: number
          updated_at?: string | null
          variant_id?: string | null
        }
        Update: {
          cart_id?: string
          created_at?: string | null
          currency?: string | null
          id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
          updated_at?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: false
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      carts: {
        Row: {
          created_at: string | null
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "carts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          entity_type: string | null
          icon: string | null
          icon_url: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          level: number
          metadata: Json | null
          name: string
          parent_id: string | null
          path: unknown
          product_count: number | null
          seo_description: string | null
          seo_keywords: string[] | null
          seo_title: string | null
          slug: string
          sort_order: number | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          entity_type?: string | null
          icon?: string | null
          icon_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          level: number
          metadata?: Json | null
          name: string
          parent_id?: string | null
          path: unknown
          product_count?: number | null
          seo_description?: string | null
          seo_keywords?: string[] | null
          seo_title?: string | null
          slug: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          entity_type?: string | null
          icon?: string | null
          icon_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          level?: number
          metadata?: Json | null
          name?: string
          parent_id?: string | null
          path?: unknown
          product_count?: number | null
          seo_description?: string | null
          seo_keywords?: string[] | null
          seo_title?: string | null
          slug?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          category_id: string | null
          created_at: string | null
          id: string
          ip_address: unknown
          metadata: Json | null
          new_data: Json | null
          old_data: Json | null
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          category_id?: string | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          category_id?: string | null
          created_at?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          new_data?: Json | null
          old_data?: Json | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "category_audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_audit_log_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_filters: {
        Row: {
          category_id: string
          created_at: string | null
          filter_key: string
          filter_name: string
          filter_type: string
          id: string
          is_required: boolean | null
          max_value: number | null
          min_value: number | null
          options: Json | null
          sort_order: number | null
          unit: string | null
          updated_at: string | null
        }
        Insert: {
          category_id: string
          created_at?: string | null
          filter_key: string
          filter_name: string
          filter_type: string
          id?: string
          is_required?: boolean | null
          max_value?: number | null
          min_value?: number | null
          options?: Json | null
          sort_order?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Update: {
          category_id?: string
          created_at?: string | null
          filter_key?: string
          filter_name?: string
          filter_type?: string
          id?: string
          is_required?: boolean | null
          max_value?: number | null
          min_value?: number | null
          options?: Json | null
          sort_order?: number | null
          unit?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "category_filters_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_rate_limits: {
        Row: {
          conversation_id: string | null
          id: string
          message_count: number | null
          user_id: string
          window_start: string | null
        }
        Insert: {
          conversation_id?: string | null
          id?: string
          message_count?: number | null
          user_id: string
          window_start?: string | null
        }
        Update: {
          conversation_id?: string | null
          id?: string
          message_count?: number | null
          user_id?: string
          window_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_rate_limits_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_rate_limits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      commissions: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          order_id: string
          payout_date: string | null
          rate: number
          seller_id: string
          status: string | null
          stripe_transfer_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          order_id: string
          payout_date?: string | null
          rate: number
          seller_id: string
          status?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          order_id?: string
          payout_date?: string | null
          rate?: number
          seller_id?: string
          status?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commissions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commissions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reports: {
        Row: {
          content_id: string
          content_type: string
          created_at: string | null
          description: string | null
          id: string
          reason: string
          reporter_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
        }
        Insert: {
          content_id: string
          content_type: string
          created_at?: string | null
          description?: string | null
          id?: string
          reason: string
          reporter_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string | null
          description?: string | null
          id?: string
          reason?: string
          reporter_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string
          id: string
          joined_at: string | null
          last_read_at: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          conversation_id: string
          id?: string
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          id?: string
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string | null
          id: string
          is_group: boolean | null
          title: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_group?: boolean | null
          title?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_group?: boolean | null
          title?: string | null
        }
        Relationships: []
      }
      conversion_events: {
        Row: {
          created_at: string | null
          funnel_name: string
          id: string
          metadata: Json | null
          session_id: string
          step_name: string
          step_number: number
          user_id_hash: string | null
        }
        Insert: {
          created_at?: string | null
          funnel_name: string
          id?: string
          metadata?: Json | null
          session_id: string
          step_name: string
          step_number: number
          user_id_hash?: string | null
        }
        Update: {
          created_at?: string | null
          funnel_name?: string
          id?: string
          metadata?: Json | null
          session_id?: string
          step_name?: string
          step_number?: number
          user_id_hash?: string | null
        }
        Relationships: []
      }
      custom_orders: {
        Row: {
          attachments: string[] | null
          budget_max: number | null
          budget_min: number | null
          buyer_id: string
          category_path: unknown
          created_at: string | null
          currency: string | null
          deadline: string | null
          description: string
          id: string
          requirements: Json | null
          status: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          attachments?: string[] | null
          budget_max?: number | null
          budget_min?: number | null
          buyer_id: string
          category_path: unknown
          created_at?: string | null
          currency?: string | null
          deadline?: string | null
          description: string
          id?: string
          requirements?: Json | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          attachments?: string[] | null
          budget_max?: number | null
          budget_min?: number | null
          buyer_id?: string
          category_path?: unknown
          created_at?: string | null
          currency?: string | null
          deadline?: string | null
          description?: string
          id?: string
          requirements?: Json | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custom_orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_stats: {
        Row: {
          category_path: unknown
          created_at: string | null
          date: string
          metric_type: string
          value: number | null
        }
        Insert: {
          category_path?: unknown
          created_at?: string | null
          date: string
          metric_type: string
          value?: number | null
        }
        Update: {
          category_path?: unknown
          created_at?: string | null
          date?: string
          metric_type?: string
          value?: number | null
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          applicable_categories: unknown[] | null
          applicable_products: string[] | null
          applicable_sellers: string[] | null
          code: string
          created_at: string | null
          created_by: string | null
          description: string | null
          discount_type: string
          discount_value: number
          first_time_buyers_only: boolean | null
          id: string
          is_active: boolean | null
          max_discount_amount: number | null
          min_purchase_amount: number | null
          updated_at: string | null
          usage_count: number | null
          usage_limit: number | null
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          applicable_categories?: unknown[] | null
          applicable_products?: string[] | null
          applicable_sellers?: string[] | null
          code: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          discount_type: string
          discount_value: number
          first_time_buyers_only?: boolean | null
          id?: string
          is_active?: boolean | null
          max_discount_amount?: number | null
          min_purchase_amount?: number | null
          updated_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          applicable_categories?: unknown[] | null
          applicable_products?: string[] | null
          applicable_sellers?: string[] | null
          code?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          discount_type?: string
          discount_value?: number
          first_time_buyers_only?: boolean | null
          id?: string
          is_active?: boolean | null
          max_discount_amount?: number | null
          min_purchase_amount?: number | null
          updated_at?: string | null
          usage_count?: number | null
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "discount_codes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dispute_messages: {
        Row: {
          created_at: string | null
          dispute_id: string
          id: string
          is_admin: boolean | null
          message: string
          sender_id: string
        }
        Insert: {
          created_at?: string | null
          dispute_id: string
          id?: string
          is_admin?: boolean | null
          message: string
          sender_id: string
        }
        Update: {
          created_at?: string | null
          dispute_id?: string
          id?: string
          is_admin?: boolean | null
          message?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispute_messages_dispute_id_fkey"
            columns: ["dispute_id"]
            isOneToOne: false
            referencedRelation: "disputes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispute_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          created_at: string | null
          description: string
          evidence_urls: string[] | null
          id: string
          initiator_id: string
          order_id: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          respondent_id: string
          status: string | null
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description: string
          evidence_urls?: string[] | null
          id?: string
          initiator_id: string
          order_id: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          respondent_id: string
          status?: string | null
          title: string
          type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string
          evidence_urls?: string[] | null
          id?: string
          initiator_id?: string
          order_id?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          respondent_id?: string
          status?: string | null
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "disputes_initiator_id_fkey"
            columns: ["initiator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_respondent_id_fkey"
            columns: ["respondent_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      entity_tags: {
        Row: {
          created_at: string | null
          entity_id: string
          entity_type: string
          tag_id: string
        }
        Insert: {
          created_at?: string | null
          entity_id: string
          entity_type: string
          tag_id: string
        }
        Update: {
          created_at?: string | null
          entity_id?: string
          entity_type?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entity_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      event_attendees: {
        Row: {
          created_at: string | null
          event_id: string
          id: string
          status: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          event_id: string
          id?: string
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_id?: string
          id?: string
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "group_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_attendees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_rsvps: {
        Row: {
          created_at: string | null
          event_id: string
          id: string
          status: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          event_id: string
          id?: string
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          event_id?: string
          id?: string
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_rsvps_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_rsvps_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          cover_image: string | null
          created_at: string | null
          description: string | null
          end_date: string | null
          event_type: string | null
          id: string
          is_public: boolean | null
          is_virtual: boolean | null
          location: string | null
          max_attendees: number | null
          metadata: Json | null
          organizer_id: string | null
          start_date: string
          status: string | null
          title: string
          updated_at: string | null
          virtual_url: string | null
        }
        Insert: {
          cover_image?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          event_type?: string | null
          id?: string
          is_public?: boolean | null
          is_virtual?: boolean | null
          location?: string | null
          max_attendees?: number | null
          metadata?: Json | null
          organizer_id?: string | null
          start_date: string
          status?: string | null
          title: string
          updated_at?: string | null
          virtual_url?: string | null
        }
        Update: {
          cover_image?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          event_type?: string | null
          id?: string
          is_public?: boolean | null
          is_virtual?: boolean | null
          location?: string | null
          max_attendees?: number | null
          metadata?: Json | null
          organizer_id?: string | null
          start_date?: string
          status?: string | null
          title?: string
          updated_at?: string | null
          virtual_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_listing_packages: {
        Row: {
          boost_multiplier: number | null
          created_at: string | null
          currency: string | null
          description: string | null
          display_order: number | null
          duration_days: number
          id: string
          is_active: boolean | null
          name: string
          placement_types: Json | null
          price: number
        }
        Insert: {
          boost_multiplier?: number | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_order?: number | null
          duration_days: number
          id?: string
          is_active?: boolean | null
          name: string
          placement_types?: Json | null
          price: number
        }
        Update: {
          boost_multiplier?: number | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_order?: number | null
          duration_days?: number
          id?: string
          is_active?: boolean | null
          name?: string
          placement_types?: Json | null
          price?: number
        }
        Relationships: []
      }
      featured_listings: {
        Row: {
          amount_paid: number
          auction_id: string | null
          clicks: number | null
          created_at: string | null
          end_date: string
          id: string
          impressions: number | null
          package_id: string
          placement_type: string | null
          product_id: string | null
          service_id: string | null
          start_date: string
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount_paid: number
          auction_id?: string | null
          clicks?: number | null
          created_at?: string | null
          end_date: string
          id?: string
          impressions?: number | null
          package_id: string
          placement_type?: string | null
          product_id?: string | null
          service_id?: string | null
          start_date?: string
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount_paid?: number
          auction_id?: string | null
          clicks?: number | null
          created_at?: string | null
          end_date?: string
          id?: string
          impressions?: number | null
          package_id?: string
          placement_type?: string | null
          product_id?: string | null
          service_id?: string | null
          start_date?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "featured_listings_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_listings_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "featured_listing_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_listings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_listings_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_listings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      flagged_content: {
        Row: {
          action_taken: string | null
          auto_detection_score: number | null
          content_id: string
          content_owner_id: string | null
          content_snapshot: Json
          content_type: string
          created_at: string | null
          flag_reason: string
          flag_source: string
          id: string
          priority: number | null
          reporter_id: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewer_id: string | null
          rule_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          action_taken?: string | null
          auto_detection_score?: number | null
          content_id: string
          content_owner_id?: string | null
          content_snapshot: Json
          content_type: string
          created_at?: string | null
          flag_reason: string
          flag_source: string
          id?: string
          priority?: number | null
          reporter_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          rule_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          action_taken?: string | null
          auto_detection_score?: number | null
          content_id?: string
          content_owner_id?: string | null
          content_snapshot?: Json
          content_type?: string
          created_at?: string | null
          flag_reason?: string
          flag_source?: string
          id?: string
          priority?: number | null
          reporter_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          rule_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "flagged_content_content_owner_id_fkey"
            columns: ["content_owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flagged_content_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flagged_content_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flagged_content_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "moderation_rules"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string | null
          follower_id: string
          following_id: string
          id: string
        }
        Insert: {
          created_at?: string | null
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string | null
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_cards: {
        Row: {
          code: string
          created_at: string | null
          currency: string | null
          current_balance: number
          expires_at: string | null
          id: string
          initial_balance: number
          is_redeemed: boolean | null
          message: string | null
          purchaser_id: string | null
          recipient_email: string | null
          recipient_id: string | null
          redeemed_at: string | null
          updated_at: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          currency?: string | null
          current_balance: number
          expires_at?: string | null
          id?: string
          initial_balance: number
          is_redeemed?: boolean | null
          message?: string | null
          purchaser_id?: string | null
          recipient_email?: string | null
          recipient_id?: string | null
          redeemed_at?: string | null
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          currency?: string | null
          current_balance?: number
          expires_at?: string | null
          id?: string
          initial_balance?: number
          is_redeemed?: boolean | null
          message?: string | null
          purchaser_id?: string | null
          recipient_email?: string | null
          recipient_id?: string | null
          redeemed_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gift_cards_purchaser_id_fkey"
            columns: ["purchaser_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_cards_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_bans: {
        Row: {
          banned_at: string | null
          banned_by: string
          expires_at: string | null
          group_id: string
          id: string
          reason: string | null
          user_id: string
        }
        Insert: {
          banned_at?: string | null
          banned_by: string
          expires_at?: string | null
          group_id: string
          id?: string
          reason?: string | null
          user_id: string
        }
        Update: {
          banned_at?: string | null
          banned_by?: string
          expires_at?: string | null
          group_id?: string
          id?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_bans_banned_by_fkey"
            columns: ["banned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_bans_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_bans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_events: {
        Row: {
          created_at: string | null
          created_by: string
          description: string | null
          event_date: string
          group_id: string
          id: string
          location: string | null
          max_attendees: number | null
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by: string
          description?: string | null
          event_date: string
          group_id: string
          id?: string
          location?: string | null
          max_attendees?: number | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          description?: string | null
          event_date?: string
          group_id?: string
          id?: string
          location?: string | null
          max_attendees?: number | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "group_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_events_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string | null
          role: string | null
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_moderators: {
        Row: {
          granted_at: string | null
          granted_by: string
          group_id: string
          id: string
          role: string | null
          user_id: string
        }
        Insert: {
          granted_at?: string | null
          granted_by: string
          group_id: string
          id?: string
          role?: string | null
          user_id: string
        }
        Update: {
          granted_at?: string | null
          granted_by?: string
          group_id?: string
          id?: string
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_moderators_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_moderators_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_moderators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_post_comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          parent_id: string | null
          post_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          post_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          post_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_post_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "group_post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "group_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_post_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_posts: {
        Row: {
          content: string | null
          created_at: string | null
          group_id: string
          id: string
          images: string[] | null
          is_locked: boolean | null
          is_pinned: boolean | null
          moderated_at: string | null
          moderated_by: string | null
          title: string
          type: string | null
          updated_at: string | null
          user_id: string
          videos: string[] | null
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          group_id: string
          id?: string
          images?: string[] | null
          is_locked?: boolean | null
          is_pinned?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          title: string
          type?: string | null
          updated_at?: string | null
          user_id: string
          videos?: string[] | null
        }
        Update: {
          content?: string | null
          created_at?: string | null
          group_id?: string
          id?: string
          images?: string[] | null
          is_locked?: boolean | null
          is_pinned?: boolean | null
          moderated_at?: string | null
          moderated_by?: string | null
          title?: string
          type?: string | null
          updated_at?: string | null
          user_id?: string
          videos?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "group_posts_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_posts_moderated_by_fkey"
            columns: ["moderated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          allow_events: boolean | null
          avatar_url: string | null
          banner_url: string | null
          created_at: string | null
          description: string | null
          id: string
          is_private: boolean | null
          member_count: number | null
          name: string
          owner_id: string
          require_approval: boolean | null
          rules: string | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          allow_events?: boolean | null
          avatar_url?: string | null
          banner_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          member_count?: number | null
          name: string
          owner_id: string
          require_approval?: boolean | null
          rules?: string | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          allow_events?: boolean | null
          avatar_url?: string | null
          banner_url?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_private?: boolean | null
          member_count?: number | null
          name?: string
          owner_id?: string
          require_approval?: boolean | null
          rules?: string | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "groups_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      likes: {
        Row: {
          comment_id: string | null
          created_at: string | null
          id: string
          post_id: string | null
          product_id: string | null
          user_id: string
        }
        Insert: {
          comment_id?: string | null
          created_at?: string | null
          id?: string
          post_id?: string | null
          product_id?: string | null
          user_id: string
        }
        Update: {
          comment_id?: string | null
          created_at?: string | null
          id?: string
          post_id?: string | null
          product_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "likes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_attachments: {
        Row: {
          created_at: string | null
          file_name: string | null
          file_size: number | null
          file_type: string
          file_url: string
          id: string
          message_id: string
          metadata: Json | null
          mime_type: string | null
          thumbnail_url: string | null
        }
        Insert: {
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type: string
          file_url: string
          id?: string
          message_id: string
          metadata?: Json | null
          mime_type?: string | null
          thumbnail_url?: string | null
        }
        Update: {
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string
          file_url?: string
          id?: string
          message_id?: string
          metadata?: Json | null
          mime_type?: string | null
          thumbnail_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_queue: {
        Row: {
          action: string
          conversation_id: string
          created_at: string | null
          id: string
          max_retries: number | null
          message_id: string | null
          payload: Json
          priority: number | null
          processed_at: string | null
          retry_count: number | null
          status: string | null
          user_id: string
        }
        Insert: {
          action: string
          conversation_id: string
          created_at?: string | null
          id?: string
          max_retries?: number | null
          message_id?: string | null
          payload: Json
          priority?: number | null
          processed_at?: string | null
          retry_count?: number | null
          status?: string | null
          user_id: string
        }
        Update: {
          action?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          max_retries?: number | null
          message_id?: string | null
          payload?: Json
          priority?: number | null
          processed_at?: string | null
          retry_count?: number | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_queue_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_queue_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_queue_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string
          id: string
          message_id: string
          reaction: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          reaction: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          reaction?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_read_receipts: {
        Row: {
          id: string
          message_id: string
          read_at: string | null
          user_id: string
        }
        Insert: {
          id?: string
          message_id: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          id?: string
          message_id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_read_receipts_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_read_receipts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          message_id: string
          reason: string
          reporter_id: string
          status: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          message_id: string
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          message_id?: string
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reports_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: string[] | null
          client_id: string | null
          content: string | null
          conversation_id: string
          created_at: string | null
          delivered_at: string | null
          delivery_status: string | null
          id: string
          message_type: string | null
          read_at: string | null
          reply_to_id: string | null
          retry_count: number | null
          seen_by: string[] | null
          sender_id: string
        }
        Insert: {
          attachments?: string[] | null
          client_id?: string | null
          content?: string | null
          conversation_id: string
          created_at?: string | null
          delivered_at?: string | null
          delivery_status?: string | null
          id?: string
          message_type?: string | null
          read_at?: string | null
          reply_to_id?: string | null
          retry_count?: number | null
          seen_by?: string[] | null
          sender_id: string
        }
        Update: {
          attachments?: string[] | null
          client_id?: string | null
          content?: string | null
          conversation_id?: string
          created_at?: string | null
          delivered_at?: string | null
          delivery_status?: string | null
          id?: string
          message_type?: string | null
          read_at?: string | null
          reply_to_id?: string | null
          retry_count?: number | null
          seen_by?: string[] | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      migration_history: {
        Row: {
          applied_at: string | null
          checksum: string | null
          details: Json | null
          id: number
          migration_name: string
          rolled_back_at: string | null
        }
        Insert: {
          applied_at?: string | null
          checksum?: string | null
          details?: Json | null
          id?: number
          migration_name: string
          rolled_back_at?: string | null
        }
        Update: {
          applied_at?: string | null
          checksum?: string | null
          details?: Json | null
          id?: number
          migration_name?: string
          rolled_back_at?: string | null
        }
        Relationships: []
      }
      moderation_appeals: {
        Row: {
          appeal_reason: string
          appeal_type: string
          created_at: string | null
          flagged_content_id: string | null
          id: string
          moderation_history_id: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewer_id: string | null
          status: string | null
          supporting_evidence: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          appeal_reason: string
          appeal_type: string
          created_at?: string | null
          flagged_content_id?: string | null
          id?: string
          moderation_history_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          status?: string | null
          supporting_evidence?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          appeal_reason?: string
          appeal_type?: string
          created_at?: string | null
          flagged_content_id?: string | null
          id?: string
          moderation_history_id?: string | null
          review_notes?: string | null
          reviewed_at?: string | null
          reviewer_id?: string | null
          status?: string | null
          supporting_evidence?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_appeals_flagged_content_id_fkey"
            columns: ["flagged_content_id"]
            isOneToOne: false
            referencedRelation: "flagged_content"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_appeals_moderation_history_id_fkey"
            columns: ["moderation_history_id"]
            isOneToOne: false
            referencedRelation: "user_moderation_history"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_appeals_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_appeals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          actor_type: string | null
          created_at: string | null
          details: Json | null
          id: string
          ip_address: unknown
          target_id: string
          target_type: string
          user_agent: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_type?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          target_id: string
          target_type: string
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_type?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          target_id?: string
          target_type?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "moderation_audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_rules: {
        Row: {
          action: string
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          rule_config: Json
          rule_type: string
          severity: string | null
          target_type: string
          updated_at: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          rule_config: Json
          rule_type: string
          severity?: string | null
          target_type: string
          updated_at?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          rule_config?: Json
          rule_type?: string
          severity?: string | null
          target_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "moderation_rules_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string | null
          email_enabled: boolean | null
          in_app_enabled: boolean | null
          notification_type: string
          push_enabled: boolean | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email_enabled?: boolean | null
          in_app_enabled?: boolean | null
          notification_type: string
          push_enabled?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email_enabled?: boolean | null
          in_app_enabled?: boolean | null
          notification_type?: string
          push_enabled?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_type: string | null
          action_url: string | null
          category: string | null
          created_at: string | null
          description: string | null
          expires_at: string | null
          group_key: string | null
          grouped_count: number | null
          id: string
          image_url: string | null
          is_read: boolean | null
          link: string | null
          metadata: Json | null
          priority: string | null
          title: string
          type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          action_type?: string | null
          action_url?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          group_key?: string | null
          grouped_count?: number | null
          id?: string
          image_url?: string | null
          is_read?: boolean | null
          link?: string | null
          metadata?: Json | null
          priority?: string | null
          title: string
          type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          action_type?: string | null
          action_url?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          expires_at?: string | null
          group_key?: string | null
          grouped_count?: number | null
          id?: string
          image_url?: string | null
          is_read?: boolean | null
          link?: string | null
          metadata?: Json | null
          priority?: string | null
          title?: string
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string | null
          currency: string | null
          id: string
          item_status: string | null
          order_id: string
          product_id: string
          quantity: number
          unit_price: number
          variant_id: string | null
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          id?: string
          item_status?: string | null
          order_id: string
          product_id: string
          quantity: number
          unit_price: number
          variant_id?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          id?: string
          item_status?: string | null
          order_id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          billing_address: Json
          buyer_id: string
          carrier: string | null
          created_at: string | null
          currency: string | null
          delivered_at: string | null
          discount_amount: number | null
          escrow_status: string | null
          id: string
          notes: string | null
          payment_intent_id: string | null
          payment_method: string | null
          seller_id: string
          shipped_at: string | null
          shipping_address: Json
          shipping_amount: number | null
          status: string | null
          tax_amount: number | null
          total_amount: number
          tracking_number: string | null
          type: string | null
          updated_at: string | null
        }
        Insert: {
          billing_address: Json
          buyer_id: string
          carrier?: string | null
          created_at?: string | null
          currency?: string | null
          delivered_at?: string | null
          discount_amount?: number | null
          escrow_status?: string | null
          id?: string
          notes?: string | null
          payment_intent_id?: string | null
          payment_method?: string | null
          seller_id: string
          shipped_at?: string | null
          shipping_address: Json
          shipping_amount?: number | null
          status?: string | null
          tax_amount?: number | null
          total_amount: number
          tracking_number?: string | null
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          billing_address?: Json
          buyer_id?: string
          carrier?: string | null
          created_at?: string | null
          currency?: string | null
          delivered_at?: string | null
          discount_amount?: number | null
          escrow_status?: string | null
          id?: string
          notes?: string | null
          payment_intent_id?: string | null
          payment_method?: string | null
          seller_id?: string
          shipped_at?: string | null
          shipping_address?: Json
          shipping_amount?: number | null
          status?: string | null
          tax_amount?: number | null
          total_amount?: number
          tracking_number?: string | null
          type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_transactions: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          external_transaction_id: string | null
          fraud_flags: Json | null
          fraud_score: number | null
          id: string
          ip_address: unknown
          metadata: Json | null
          payment_method: string | null
          payment_provider: string | null
          reference_id: string | null
          reference_type: string | null
          status: string | null
          type: string
          updated_at: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          external_transaction_id?: string | null
          fraud_flags?: Json | null
          fraud_score?: number | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          payment_method?: string | null
          payment_provider?: string | null
          reference_id?: string | null
          reference_type?: string | null
          status?: string | null
          type: string
          updated_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          external_transaction_id?: string | null
          fraud_flags?: Json | null
          fraud_score?: number | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          payment_method?: string | null
          payment_provider?: string | null
          reference_id?: string | null
          reference_type?: string | null
          status?: string | null
          type?: string
          updated_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          buyer_id: string
          created_at: string | null
          currency: string | null
          id: string
          metadata: Json | null
          order_id: string
          payment_id: string | null
          processed_at: string | null
          provider: string | null
          provider_intent_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          buyer_id: string
          created_at?: string | null
          currency?: string | null
          id?: string
          metadata?: Json | null
          order_id: string
          payment_id?: string | null
          processed_at?: string | null
          provider?: string | null
          provider_intent_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          buyer_id?: string
          created_at?: string | null
          currency?: string | null
          id?: string
          metadata?: Json | null
          order_id?: string
          payment_id?: string | null
          processed_at?: string | null
          provider?: string | null
          provider_intent_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_methods: {
        Row: {
          created_at: string | null
          details: Json
          id: string
          is_default: boolean | null
          is_verified: boolean | null
          type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          details?: Json
          id?: string
          is_default?: boolean | null
          is_verified?: boolean | null
          type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          details?: Json
          id?: string
          is_default?: boolean | null
          is_verified?: boolean | null
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_methods_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_schedules: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          id: string
          notes: string | null
          payout_method: string | null
          processed_at: string | null
          scheduled_for: string
          seller_id: string
          status: string | null
          stripe_transfer_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          id?: string
          notes?: string | null
          payout_method?: string | null
          processed_at?: string | null
          scheduled_for: string
          seller_id: string
          status?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          notes?: string | null
          payout_method?: string | null
          processed_at?: string | null
          scheduled_for?: string
          seller_id?: string
          status?: string | null
          stripe_transfer_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payout_schedules_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          failure_reason: string | null
          id: string
          metadata: Json | null
          payout_method_id: string | null
          processed_at: string | null
          status: string | null
          transaction_reference: string | null
          updated_at: string | null
          user_id: string
          wallet_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          failure_reason?: string | null
          id?: string
          metadata?: Json | null
          payout_method_id?: string | null
          processed_at?: string | null
          status?: string | null
          transaction_reference?: string | null
          updated_at?: string | null
          user_id: string
          wallet_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          failure_reason?: string | null
          id?: string
          metadata?: Json | null
          payout_method_id?: string | null
          processed_at?: string | null
          status?: string | null
          transaction_reference?: string | null
          updated_at?: string | null
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payouts_payout_method_id_fkey"
            columns: ["payout_method_id"]
            isOneToOne: false
            referencedRelation: "payout_methods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          parent_id: string | null
          post_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          post_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          parent_id?: string | null
          post_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          type: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          type?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      post_shares: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_shares_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_shares_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          category_path: unknown
          content: string | null
          created_at: string | null
          deleted_at: string | null
          engagement_score: number | null
          id: string
          images: string[] | null
          location: string | null
          product_id: string | null
          product_tags: string[] | null
          tags: string[] | null
          type: string | null
          updated_at: string | null
          user_id: string
          videos: string[] | null
          visibility: string | null
        }
        Insert: {
          category_path?: unknown
          content?: string | null
          created_at?: string | null
          deleted_at?: string | null
          engagement_score?: number | null
          id?: string
          images?: string[] | null
          location?: string | null
          product_id?: string | null
          product_tags?: string[] | null
          tags?: string[] | null
          type?: string | null
          updated_at?: string | null
          user_id: string
          videos?: string[] | null
          visibility?: string | null
        }
        Update: {
          category_path?: unknown
          content?: string | null
          created_at?: string | null
          deleted_at?: string | null
          engagement_score?: number | null
          id?: string
          images?: string[] | null
          location?: string | null
          product_id?: string | null
          product_tags?: string[] | null
          tags?: string[] | null
          type?: string | null
          updated_at?: string | null
          user_id?: string
          videos?: string[] | null
          visibility?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_analytics: {
        Row: {
          cart_adds_today: number | null
          cart_adds_total: number | null
          last_viewed_at: string | null
          product_id: string
          purchases_total: number | null
          shares_total: number | null
          updated_at: string | null
          views_month: number | null
          views_today: number | null
          views_total: number | null
          views_week: number | null
          wishlist_adds_total: number | null
        }
        Insert: {
          cart_adds_today?: number | null
          cart_adds_total?: number | null
          last_viewed_at?: string | null
          product_id: string
          purchases_total?: number | null
          shares_total?: number | null
          updated_at?: string | null
          views_month?: number | null
          views_today?: number | null
          views_total?: number | null
          views_week?: number | null
          wishlist_adds_total?: number | null
        }
        Update: {
          cart_adds_today?: number | null
          cart_adds_total?: number | null
          last_viewed_at?: string | null
          product_id?: string
          purchases_total?: number | null
          shares_total?: number | null
          updated_at?: string | null
          views_month?: number | null
          views_today?: number | null
          views_total?: number | null
          views_week?: number | null
          wishlist_adds_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_analytics_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_comparisons: {
        Row: {
          created_at: string | null
          id: string
          name: string | null
          product_ids: string[]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name?: string | null
          product_ids: string[]
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string | null
          product_ids?: string[]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_comparisons_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_media: {
        Row: {
          alt_text: string | null
          created_at: string | null
          id: string
          metadata: Json | null
          product_id: string
          sort_order: number | null
          type: string
          url: string
        }
        Insert: {
          alt_text?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          product_id: string
          sort_order?: number | null
          type: string
          url: string
        }
        Update: {
          alt_text?: string | null
          created_at?: string | null
          id?: string
          metadata?: Json | null
          product_id?: string
          sort_order?: number | null
          type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_media_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_similarities: {
        Row: {
          product_id: string
          similar_product_id: string
          similarity_score: number
          similarity_type: string | null
          updated_at: string | null
        }
        Insert: {
          product_id: string
          similar_product_id: string
          similarity_score: number
          similarity_type?: string | null
          updated_at?: string | null
        }
        Update: {
          product_id?: string
          similar_product_id?: string
          similarity_score?: number
          similarity_type?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      product_stats: {
        Row: {
          average_rating: number | null
          cart_additions: number | null
          conversion_rate: number | null
          created_at: string | null
          date: string
          product_id: string
          purchases: number | null
          revenue: number | null
          review_count: number | null
          shares: number | null
          updated_at: string | null
          views: number | null
          wishlist_additions: number | null
        }
        Insert: {
          average_rating?: number | null
          cart_additions?: number | null
          conversion_rate?: number | null
          created_at?: string | null
          date: string
          product_id: string
          purchases?: number | null
          revenue?: number | null
          review_count?: number | null
          shares?: number | null
          updated_at?: string | null
          views?: number | null
          wishlist_additions?: number | null
        }
        Update: {
          average_rating?: number | null
          cart_additions?: number | null
          conversion_rate?: number | null
          created_at?: string | null
          date?: string
          product_id?: string
          purchases?: number | null
          revenue?: number | null
          review_count?: number | null
          shares?: number | null
          updated_at?: string | null
          views?: number | null
          wishlist_additions?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_stats_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          attributes: Json
          created_at: string | null
          id: string
          name: string
          price_modifier: number | null
          product_id: string
          sku: string | null
          sort_order: number | null
          stock_quantity: number | null
        }
        Insert: {
          attributes: Json
          created_at?: string | null
          id?: string
          name: string
          price_modifier?: number | null
          product_id: string
          sku?: string | null
          sort_order?: number | null
          stock_quantity?: number | null
        }
        Update: {
          attributes?: Json
          created_at?: string | null
          id?: string
          name?: string
          price_modifier?: number | null
          product_id?: string
          sku?: string | null
          sort_order?: number | null
          stock_quantity?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          attributes: Json | null
          category_path: unknown
          condition: string | null
          created_at: string | null
          currency: string | null
          deleted_at: string | null
          description: string
          dimensions: Json | null
          featured_until: string | null
          id: string
          images: string[] | null
          is_available: boolean | null
          material: string | null
          price: number
          search_vector: unknown
          seller_id: string
          seo_description: string | null
          seo_title: string | null
          status: string | null
          stock_quantity: number | null
          tags: string[] | null
          title: string
          type: string | null
          updated_at: string | null
          videos: string[] | null
          weight: number | null
        }
        Insert: {
          attributes?: Json | null
          category_path: unknown
          condition?: string | null
          created_at?: string | null
          currency?: string | null
          deleted_at?: string | null
          description?: string
          dimensions?: Json | null
          featured_until?: string | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          material?: string | null
          price: number
          search_vector?: unknown
          seller_id: string
          seo_description?: string | null
          seo_title?: string | null
          status?: string | null
          stock_quantity?: number | null
          tags?: string[] | null
          title: string
          type?: string | null
          updated_at?: string | null
          videos?: string[] | null
          weight?: number | null
        }
        Update: {
          attributes?: Json | null
          category_path?: unknown
          condition?: string | null
          created_at?: string | null
          currency?: string | null
          deleted_at?: string | null
          description?: string
          dimensions?: Json | null
          featured_until?: string | null
          id?: string
          images?: string[] | null
          is_available?: boolean | null
          material?: string | null
          price?: number
          search_vector?: unknown
          seller_id?: string
          seo_description?: string | null
          seo_title?: string | null
          status?: string | null
          stock_quantity?: number | null
          tags?: string[] | null
          title?: string
          type?: string | null
          updated_at?: string | null
          videos?: string[] | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          badges: Json | null
          ban_reason: string | null
          banned_at: string | null
          bio: string | null
          birthday: string | null
          birthday_visibility: string | null
          business_country: string | null
          business_description: string | null
          business_name: string | null
          business_registration_number: string | null
          business_social_links: Json | null
          business_type: string | null
          business_website: string | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          country: string | null
          cover_image_url: string | null
          created_at: string | null
          display_name: string | null
          email: string | null
          email_verified: boolean | null
          email_visibility: string | null
          facebook: string | null
          gender: string | null
          id: string
          instagram: string | null
          interests: string[] | null
          is_online: boolean | null
          is_seller: boolean | null
          last_active_at: string | null
          linkedin: string | null
          location: string | null
          onboarding_complete: boolean | null
          onboarding_step: number | null
          phone_verified: boolean | null
          phone_visibility: string | null
          profile_completion_percentage: number | null
          profile_type: string | null
          role: string | null
          search_vector: unknown
          seller_level: number | null
          seller_rating: number | null
          seller_verified: boolean | null
          store_description: string | null
          store_logo: string | null
          store_name: string | null
          tax_id: string | null
          tiktok: string | null
          total_reviews: number | null
          total_sales: number | null
          twitter: string | null
          updated_at: string | null
          user_type: string | null
          username: string | null
          website: string | null
          youtube: string | null
        }
        Insert: {
          avatar_url?: string | null
          badges?: Json | null
          ban_reason?: string | null
          banned_at?: string | null
          bio?: string | null
          birthday?: string | null
          birthday_visibility?: string | null
          business_country?: string | null
          business_description?: string | null
          business_name?: string | null
          business_registration_number?: string | null
          business_social_links?: Json | null
          business_type?: string | null
          business_website?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          email_verified?: boolean | null
          email_visibility?: string | null
          facebook?: string | null
          gender?: string | null
          id: string
          instagram?: string | null
          interests?: string[] | null
          is_online?: boolean | null
          is_seller?: boolean | null
          last_active_at?: string | null
          linkedin?: string | null
          location?: string | null
          onboarding_complete?: boolean | null
          onboarding_step?: number | null
          phone_verified?: boolean | null
          phone_visibility?: string | null
          profile_completion_percentage?: number | null
          profile_type?: string | null
          role?: string | null
          search_vector?: unknown
          seller_level?: number | null
          seller_rating?: number | null
          seller_verified?: boolean | null
          store_description?: string | null
          store_logo?: string | null
          store_name?: string | null
          tax_id?: string | null
          tiktok?: string | null
          total_reviews?: number | null
          total_sales?: number | null
          twitter?: string | null
          updated_at?: string | null
          user_type?: string | null
          username?: string | null
          website?: string | null
          youtube?: string | null
        }
        Update: {
          avatar_url?: string | null
          badges?: Json | null
          ban_reason?: string | null
          banned_at?: string | null
          bio?: string | null
          birthday?: string | null
          birthday_visibility?: string | null
          business_country?: string | null
          business_description?: string | null
          business_name?: string | null
          business_registration_number?: string | null
          business_social_links?: Json | null
          business_type?: string | null
          business_website?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          display_name?: string | null
          email?: string | null
          email_verified?: boolean | null
          email_visibility?: string | null
          facebook?: string | null
          gender?: string | null
          id?: string
          instagram?: string | null
          interests?: string[] | null
          is_online?: boolean | null
          is_seller?: boolean | null
          last_active_at?: string | null
          linkedin?: string | null
          location?: string | null
          onboarding_complete?: boolean | null
          onboarding_step?: number | null
          phone_verified?: boolean | null
          phone_visibility?: string | null
          profile_completion_percentage?: number | null
          profile_type?: string | null
          role?: string | null
          search_vector?: unknown
          seller_level?: number | null
          seller_rating?: number | null
          seller_verified?: boolean | null
          store_description?: string | null
          store_logo?: string | null
          store_name?: string | null
          tax_id?: string | null
          tiktok?: string | null
          total_reviews?: number | null
          total_sales?: number | null
          twitter?: string | null
          updated_at?: string | null
          user_type?: string | null
          username?: string | null
          website?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string | null
          created_at: string | null
          endpoint: string
          id: string
          is_active: boolean | null
          p256dh: string | null
          updated_at: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth?: string | null
          created_at?: string | null
          endpoint: string
          id?: string
          is_active?: boolean | null
          p256dh?: string | null
          updated_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string | null
          created_at?: string | null
          endpoint?: string
          id?: string
          is_active?: boolean | null
          p256dh?: string | null
          updated_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          created_at: string | null
          device_info: Json | null
          id: string
          is_active: boolean | null
          last_used_at: string | null
          platform: string
          token: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          device_info?: Json | null
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          platform: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_info?: Json | null
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          action: string
          count: number | null
          id: string
          identifier: string
          window_start: string | null
        }
        Insert: {
          action: string
          count?: number | null
          id?: string
          identifier: string
          window_start?: string | null
        }
        Update: {
          action?: string
          count?: number | null
          id?: string
          identifier?: string
          window_start?: string | null
        }
        Relationships: []
      }
      recommendations: {
        Row: {
          algorithm_version: string | null
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          position: number | null
          recommendation_type: string
          score: number | null
          session_id: string | null
          user_id: string
          was_clicked: boolean | null
          was_purchased: boolean | null
        }
        Insert: {
          algorithm_version?: string | null
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          position?: number | null
          recommendation_type: string
          score?: number | null
          session_id?: string | null
          user_id: string
          was_clicked?: boolean | null
          was_purchased?: boolean | null
        }
        Update: {
          algorithm_version?: string | null
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          position?: number | null
          recommendation_type?: string
          score?: number | null
          session_id?: string | null
          user_id?: string
          was_clicked?: boolean | null
          was_purchased?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "recommendations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      refunds: {
        Row: {
          amount: number
          buyer_id: string
          created_at: string | null
          id: string
          notes: string | null
          order_id: string
          payment_id: string
          processed_at: string | null
          provider_refund_id: string | null
          reason: string | null
          status: string | null
        }
        Insert: {
          amount: number
          buyer_id: string
          created_at?: string | null
          id?: string
          notes?: string | null
          order_id: string
          payment_id: string
          processed_at?: string | null
          provider_refund_id?: string | null
          reason?: string | null
          status?: string | null
        }
        Update: {
          amount?: number
          buyer_id?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          order_id?: string
          payment_id?: string
          processed_at?: string | null
          provider_refund_id?: string | null
          reason?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refunds_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      review_responses: {
        Row: {
          content: string
          created_at: string | null
          id: string
          review_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          review_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          review_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_responses_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      review_votes: {
        Row: {
          created_at: string | null
          id: string
          review_id: string
          user_id: string
          vote_type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          review_id: string
          user_id: string
          vote_type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          review_id?: string
          user_id?: string
          vote_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_votes_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          cons: string[] | null
          content: string
          created_at: string | null
          helpful_votes: number | null
          id: string
          order_id: string | null
          product_id: string | null
          pros: string[] | null
          rating: number
          seller_response: string | null
          seller_response_at: string | null
          service_id: string | null
          title: string | null
          updated_at: string | null
          user_id: string
          verified_purchase: boolean | null
        }
        Insert: {
          cons?: string[] | null
          content: string
          created_at?: string | null
          helpful_votes?: number | null
          id?: string
          order_id?: string | null
          product_id?: string | null
          pros?: string[] | null
          rating: number
          seller_response?: string | null
          seller_response_at?: string | null
          service_id?: string | null
          title?: string | null
          updated_at?: string | null
          user_id: string
          verified_purchase?: boolean | null
        }
        Update: {
          cons?: string[] | null
          content?: string
          created_at?: string | null
          helpful_votes?: number | null
          id?: string
          order_id?: string | null
          product_id?: string | null
          pros?: string[] | null
          rating?: number
          seller_response?: string | null
          seller_response_at?: string | null
          service_id?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string
          verified_purchase?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_posts: {
        Row: {
          id: string
          post_id: string
          saved_at: string | null
          user_id: string
        }
        Insert: {
          id?: string
          post_id: string
          saved_at?: string | null
          user_id: string
        }
        Update: {
          id?: string
          post_id?: string
          saved_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_posts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      search_analytics: {
        Row: {
          clicked_position: number | null
          clicked_result_id: string | null
          created_at: string | null
          id: string
          query: string
          query_normalized: string
          results_count: number | null
          search_type: string | null
          session_id: string | null
          user_id_hash: string | null
        }
        Insert: {
          clicked_position?: number | null
          clicked_result_id?: string | null
          created_at?: string | null
          id?: string
          query: string
          query_normalized: string
          results_count?: number | null
          search_type?: string | null
          session_id?: string | null
          user_id_hash?: string | null
        }
        Update: {
          clicked_position?: number | null
          clicked_result_id?: string | null
          created_at?: string | null
          id?: string
          query?: string
          query_normalized?: string
          results_count?: number | null
          search_type?: string | null
          session_id?: string | null
          user_id_hash?: string | null
        }
        Relationships: []
      }
      search_history: {
        Row: {
          created_at: string | null
          id: string
          query: string
          result_count: number | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          query: string
          result_count?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          query?: string
          result_count?: number | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "search_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      search_queries: {
        Row: {
          created_at: string | null
          filters: Json | null
          id: string
          ip_address: unknown
          query: string
          results_count: number | null
          search_type: string | null
          session_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          filters?: Json | null
          id?: string
          ip_address?: unknown
          query: string
          results_count?: number | null
          search_type?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          filters?: Json | null
          id?: string
          ip_address?: unknown
          query?: string
          results_count?: number | null
          search_type?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "search_queries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_audit_log: {
        Row: {
          action: string
          created_at: string | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          new_value: Json | null
          old_value: Json | null
          seller_id: string
          user_agent: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          new_value?: Json | null
          old_value?: Json | null
          seller_id: string
          user_agent?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          new_value?: Json | null
          old_value?: Json | null
          seller_id?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_audit_log_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_balances: {
        Row: {
          available_balance: number | null
          created_at: string | null
          currency: string | null
          id: string
          last_payout_at: string | null
          pending_balance: number | null
          seller_id: string
          total_earnings: number | null
          updated_at: string | null
        }
        Insert: {
          available_balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          last_payout_at?: string | null
          pending_balance?: number | null
          seller_id: string
          total_earnings?: number | null
          updated_at?: string | null
        }
        Update: {
          available_balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          last_payout_at?: string | null
          pending_balance?: number | null
          seller_id?: string
          total_earnings?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_balances_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_promotions: {
        Row: {
          applies_to: string | null
          category_ids: string[] | null
          created_at: string | null
          current_uses: number | null
          discount_code: string | null
          discount_type: string | null
          discount_value: number
          ends_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          min_purchase: number | null
          name: string
          product_ids: string[] | null
          promo_type: string
          seller_id: string
          starts_at: string | null
          updated_at: string | null
        }
        Insert: {
          applies_to?: string | null
          category_ids?: string[] | null
          created_at?: string | null
          current_uses?: number | null
          discount_code?: string | null
          discount_type?: string | null
          discount_value: number
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_purchase?: number | null
          name: string
          product_ids?: string[] | null
          promo_type: string
          seller_id: string
          starts_at?: string | null
          updated_at?: string | null
        }
        Update: {
          applies_to?: string | null
          category_ids?: string[] | null
          created_at?: string | null
          current_uses?: number | null
          discount_code?: string | null
          discount_type?: string | null
          discount_value?: number
          ends_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_purchase?: number | null
          name?: string
          product_ids?: string[] | null
          promo_type?: string
          seller_id?: string
          starts_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_promotions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_stats: {
        Row: {
          average_order_value: number | null
          conversion_rate: number | null
          created_at: string | null
          customer_satisfaction: number | null
          date: string
          orders_count: number | null
          products_sold: number | null
          return_rate: number | null
          revenue: number | null
          seller_id: string
          updated_at: string | null
        }
        Insert: {
          average_order_value?: number | null
          conversion_rate?: number | null
          created_at?: string | null
          customer_satisfaction?: number | null
          date: string
          orders_count?: number | null
          products_sold?: number | null
          return_rate?: number | null
          revenue?: number | null
          seller_id: string
          updated_at?: string | null
        }
        Update: {
          average_order_value?: number | null
          conversion_rate?: number | null
          created_at?: string | null
          customer_satisfaction?: number | null
          date?: string
          orders_count?: number | null
          products_sold?: number | null
          return_rate?: number | null
          revenue?: number | null
          seller_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_stats_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_subscriptions: {
        Row: {
          commission_rate: number
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          features: Json | null
          id: string
          monthly_fee: number | null
          seller_id: string
          status: string | null
          stripe_subscription_id: string | null
          tier: string
          updated_at: string | null
        }
        Insert: {
          commission_rate?: number
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          features?: Json | null
          id?: string
          monthly_fee?: number | null
          seller_id: string
          status?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          updated_at?: string | null
        }
        Update: {
          commission_rate?: number
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          features?: Json | null
          id?: string
          monthly_fee?: number | null
          seller_id?: string
          status?: string | null
          stripe_subscription_id?: string | null
          tier?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seller_subscriptions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_offers: {
        Row: {
          created_at: string | null
          currency: string | null
          custom_order_id: string
          delivery_days: number | null
          description: string | null
          id: string
          portfolio_links: string[] | null
          proposed_price: number
          seller_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          custom_order_id: string
          delivery_days?: number | null
          description?: string | null
          id?: string
          portfolio_links?: string[] | null
          proposed_price: number
          seller_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          custom_order_id?: string
          delivery_days?: number | null
          description?: string | null
          id?: string
          portfolio_links?: string[] | null
          proposed_price?: number
          seller_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_offers_custom_order_id_fkey"
            columns: ["custom_order_id"]
            isOneToOne: false
            referencedRelation: "custom_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_offers_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          category_path: unknown
          created_at: string | null
          currency: string | null
          delivery_days: number | null
          description: string
          features: string[] | null
          id: string
          images: string[] | null
          requirements: string[] | null
          revisions_included: number | null
          seller_id: string
          starting_price: number
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          category_path: unknown
          created_at?: string | null
          currency?: string | null
          delivery_days?: number | null
          description: string
          features?: string[] | null
          id?: string
          images?: string[] | null
          requirements?: string[] | null
          revisions_included?: number | null
          seller_id: string
          starting_price: number
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category_path?: unknown
          created_at?: string | null
          currency?: string | null
          delivery_days?: number | null
          description?: string
          features?: string[] | null
          id?: string
          images?: string[] | null
          requirements?: string[] | null
          revisions_included?: number | null
          seller_id?: string
          starting_price?: number
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "services_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shill_bid_alerts: {
        Row: {
          alert_type: string
          auction_id: string
          bidder_id: string | null
          created_at: string | null
          details: Json | null
          id: string
          is_confirmed: boolean | null
          reviewed_at: string | null
          reviewed_by: string | null
          seller_id: string | null
        }
        Insert: {
          alert_type: string
          auction_id: string
          bidder_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          is_confirmed?: boolean | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_id?: string | null
        }
        Update: {
          alert_type?: string
          auction_id?: string
          bidder_id?: string | null
          created_at?: string | null
          details?: Json | null
          id?: string
          is_confirmed?: boolean | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          seller_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shill_bid_alerts_bidder_id_fkey"
            columns: ["bidder_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shill_bid_alerts_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shill_bid_alerts_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          actual_delivery: string | null
          actual_delivery_date: string | null
          buyer_id: string | null
          carrier: string | null
          carrier_code: string | null
          created_at: string | null
          declared_value: number | null
          delivered_at: string | null
          destination_address: Json | null
          dimensions: Json | null
          estimated_delivery: string | null
          estimated_delivery_date: string | null
          id: string
          insurance_cost: number | null
          notes: string | null
          order_id: string
          origin_address: Json | null
          package_dimensions: Json | null
          package_weight_kg: number | null
          seller_id: string | null
          shipped_at: string | null
          shipping_address: Json
          shipping_cost: number | null
          shipping_method_id: string | null
          shipping_method_name: string | null
          status: string | null
          total_cost: number | null
          tracking_number: string | null
          updated_at: string | null
          weight: number | null
        }
        Insert: {
          actual_delivery?: string | null
          actual_delivery_date?: string | null
          buyer_id?: string | null
          carrier?: string | null
          carrier_code?: string | null
          created_at?: string | null
          declared_value?: number | null
          delivered_at?: string | null
          destination_address?: Json | null
          dimensions?: Json | null
          estimated_delivery?: string | null
          estimated_delivery_date?: string | null
          id?: string
          insurance_cost?: number | null
          notes?: string | null
          order_id: string
          origin_address?: Json | null
          package_dimensions?: Json | null
          package_weight_kg?: number | null
          seller_id?: string | null
          shipped_at?: string | null
          shipping_address: Json
          shipping_cost?: number | null
          shipping_method_id?: string | null
          shipping_method_name?: string | null
          status?: string | null
          total_cost?: number | null
          tracking_number?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Update: {
          actual_delivery?: string | null
          actual_delivery_date?: string | null
          buyer_id?: string | null
          carrier?: string | null
          carrier_code?: string | null
          created_at?: string | null
          declared_value?: number | null
          delivered_at?: string | null
          destination_address?: Json | null
          dimensions?: Json | null
          estimated_delivery?: string | null
          estimated_delivery_date?: string | null
          id?: string
          insurance_cost?: number | null
          notes?: string | null
          order_id?: string
          origin_address?: Json | null
          package_dimensions?: Json | null
          package_weight_kg?: number | null
          seller_id?: string | null
          shipped_at?: string | null
          shipping_address?: Json
          shipping_cost?: number | null
          shipping_method_id?: string | null
          shipping_method_name?: string | null
          status?: string | null
          total_cost?: number | null
          tracking_number?: string | null
          updated_at?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shipments_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipments_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_carriers: {
        Row: {
          api_credentials: Json | null
          api_endpoint: string | null
          code: string
          created_at: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          supports_international: boolean | null
          supports_labels: boolean | null
          supports_live_rates: boolean | null
          supports_pickup: boolean | null
          supports_tracking: boolean | null
          tracking_url_template: string | null
          website_url: string | null
        }
        Insert: {
          api_credentials?: Json | null
          api_endpoint?: string | null
          code: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          supports_international?: boolean | null
          supports_labels?: boolean | null
          supports_live_rates?: boolean | null
          supports_pickup?: boolean | null
          supports_tracking?: boolean | null
          tracking_url_template?: string | null
          website_url?: string | null
        }
        Update: {
          api_credentials?: Json | null
          api_endpoint?: string | null
          code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          supports_international?: boolean | null
          supports_labels?: boolean | null
          supports_live_rates?: boolean | null
          supports_pickup?: boolean | null
          supports_tracking?: boolean | null
          tracking_url_template?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      shipping_disputes: {
        Row: {
          buyer_id: string
          buyer_photos: string[] | null
          created_at: string | null
          description: string
          dispute_type: string
          evidence_urls: string[] | null
          id: string
          messages: Json | null
          order_id: string
          resolution_amount: number | null
          resolution_notes: string | null
          resolution_type: string | null
          resolved_at: string | null
          resolved_by: string | null
          seller_id: string
          shipment_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          buyer_id: string
          buyer_photos?: string[] | null
          created_at?: string | null
          description: string
          dispute_type: string
          evidence_urls?: string[] | null
          id?: string
          messages?: Json | null
          order_id: string
          resolution_amount?: number | null
          resolution_notes?: string | null
          resolution_type?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          seller_id: string
          shipment_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          buyer_id?: string
          buyer_photos?: string[] | null
          created_at?: string | null
          description?: string
          dispute_type?: string
          evidence_urls?: string[] | null
          id?: string
          messages?: Json | null
          order_id?: string
          resolution_amount?: number | null
          resolution_notes?: string | null
          resolution_type?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          seller_id?: string
          shipment_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipping_disputes_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipping_disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipping_disputes_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipping_disputes_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_methods: {
        Row: {
          allowed_countries: string[] | null
          base_price: number | null
          created_at: string | null
          description: string | null
          display_order: number | null
          excluded_countries: string[] | null
          excluded_regions: string[] | null
          free_above: number | null
          id: string
          is_active: boolean | null
          max_days: number | null
          max_dimensions: Json | null
          max_weight_kg: number | null
          method_type: string
          min_days: number | null
          name: string
          price_per_item: number | null
          price_per_kg: number | null
          price_type: string | null
          profile_id: string | null
          seller_id: string | null
          surcharges: Json | null
        }
        Insert: {
          allowed_countries?: string[] | null
          base_price?: number | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          excluded_countries?: string[] | null
          excluded_regions?: string[] | null
          free_above?: number | null
          id?: string
          is_active?: boolean | null
          max_days?: number | null
          max_dimensions?: Json | null
          max_weight_kg?: number | null
          method_type: string
          min_days?: number | null
          name: string
          price_per_item?: number | null
          price_per_kg?: number | null
          price_type?: string | null
          profile_id?: string | null
          seller_id?: string | null
          surcharges?: Json | null
        }
        Update: {
          allowed_countries?: string[] | null
          base_price?: number | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          excluded_countries?: string[] | null
          excluded_regions?: string[] | null
          free_above?: number | null
          id?: string
          is_active?: boolean | null
          max_days?: number | null
          max_dimensions?: Json | null
          max_weight_kg?: number | null
          method_type?: string
          min_days?: number | null
          name?: string
          price_per_item?: number | null
          price_per_kg?: number | null
          price_type?: string | null
          profile_id?: string | null
          seller_id?: string | null
          surcharges?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "shipping_methods_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "shipping_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shipping_methods_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shipping_profiles: {
        Row: {
          created_at: string | null
          default_carrier: string | null
          default_rules: Json | null
          handling_time_days: number | null
          id: string
          is_active: boolean | null
          is_default: boolean | null
          name: string
          origin_address_line1: string | null
          origin_address_line2: string | null
          origin_city: string | null
          origin_country: string | null
          origin_postal_code: string | null
          origin_state: string | null
          package_presets: Json | null
          seller_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          default_carrier?: string | null
          default_rules?: Json | null
          handling_time_days?: number | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name: string
          origin_address_line1?: string | null
          origin_address_line2?: string | null
          origin_city?: string | null
          origin_country?: string | null
          origin_postal_code?: string | null
          origin_state?: string | null
          package_presets?: Json | null
          seller_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          default_carrier?: string | null
          default_rules?: Json | null
          handling_time_days?: number | null
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name?: string
          origin_address_line1?: string | null
          origin_address_line2?: string | null
          origin_city?: string | null
          origin_country?: string | null
          origin_postal_code?: string | null
          origin_state?: string | null
          package_presets?: Json | null
          seller_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipping_profiles_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stories: {
        Row: {
          content: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          media_type: string | null
          media_url: string
          thumbnail_url: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          media_type?: string | null
          media_url: string
          thumbnail_url?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          media_type?: string | null
          media_url?: string
          thumbnail_url?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_likes: {
        Row: {
          created_at: string | null
          id: string
          story_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_likes_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_replies: {
        Row: {
          content: string
          created_at: string | null
          id: string
          story_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          story_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_replies_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_replies_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_views: {
        Row: {
          id: string
          story_id: string
          viewed_at: string | null
          viewer_id: string
        }
        Insert: {
          id?: string
          story_id: string
          viewed_at?: string | null
          viewer_id: string
        }
        Update: {
          id?: string
          story_id?: string
          viewed_at?: string | null
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_views_viewer_id_fkey"
            columns: ["viewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_invoices: {
        Row: {
          amount: number
          created_at: string | null
          currency: string | null
          due_date: string | null
          id: string
          paid_at: string | null
          status: string | null
          stripe_invoice_id: string | null
          subscription_id: string
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          currency?: string | null
          due_date?: string | null
          id?: string
          paid_at?: string | null
          status?: string | null
          stripe_invoice_id?: string | null
          subscription_id: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          currency?: string | null
          due_date?: string | null
          id?: string
          paid_at?: string | null
          status?: string | null
          stripe_invoice_id?: string | null
          subscription_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_invoices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          created_at: string | null
          currency: string | null
          description: string | null
          display_order: number | null
          features: Json | null
          id: string
          is_active: boolean | null
          limits: Json | null
          name: string
          price_monthly: number
          price_yearly: number | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_order?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          limits?: Json | null
          name: string
          price_monthly: number
          price_yearly?: number | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          description?: string | null
          display_order?: number | null
          features?: Json | null
          id?: string
          is_active?: boolean | null
          limits?: Json | null
          name?: string
          price_monthly?: number
          price_yearly?: number | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      tags: {
        Row: {
          category_id: string | null
          color: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          is_trending: boolean | null
          name: string
          slug: string
          tag_type: string | null
          updated_at: string | null
          usage_count: number | null
        }
        Insert: {
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_trending?: boolean | null
          name: string
          slug: string
          tag_type?: string | null
          updated_at?: string | null
          usage_count?: number | null
        }
        Update: {
          category_id?: string | null
          color?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_trending?: boolean | null
          name?: string
          slug?: string
          tag_type?: string | null
          updated_at?: string | null
          usage_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tags_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      tracking_events: {
        Row: {
          created_at: string | null
          description: string | null
          event_time: string
          id: string
          location: string | null
          location_details: Json | null
          raw_event: Json | null
          shipment_id: string
          source: string | null
          status: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          event_time?: string
          id?: string
          location?: string | null
          location_details?: Json | null
          raw_event?: Json | null
          shipment_id: string
          source?: string | null
          status: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          event_time?: string
          id?: string
          location?: string | null
          location_details?: Json | null
          raw_event?: Json | null
          shipment_id?: string
          source?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracking_events_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      trending_products: {
        Row: {
          calculated_at: string | null
          id: string
          period: string
          product_id: string
          purchase_count: number | null
          score: number
          view_count: number | null
          wishlist_count: number | null
        }
        Insert: {
          calculated_at?: string | null
          id?: string
          period: string
          product_id: string
          purchase_count?: number | null
          score?: number
          view_count?: number | null
          wishlist_count?: number | null
        }
        Update: {
          calculated_at?: string | null
          id?: string
          period?: string
          product_id?: string
          purchase_count?: number | null
          score?: number
          view_count?: number | null
          wishlist_count?: number | null
        }
        Relationships: []
      }
      trending_scores: {
        Row: {
          comments_count: number | null
          content_id: string
          content_type: string
          id: string
          last_calculated: string | null
          likes_count: number | null
          purchases_count: number | null
          score: number | null
          shares_count: number | null
          views_count: number | null
        }
        Insert: {
          comments_count?: number | null
          content_id: string
          content_type: string
          id?: string
          last_calculated?: string | null
          likes_count?: number | null
          purchases_count?: number | null
          score?: number | null
          shares_count?: number | null
          views_count?: number | null
        }
        Update: {
          comments_count?: number | null
          content_id?: string
          content_type?: string
          id?: string
          last_calculated?: string | null
          likes_count?: number | null
          purchases_count?: number | null
          score?: number | null
          shares_count?: number | null
          views_count?: number | null
        }
        Relationships: []
      }
      typing_indicators: {
        Row: {
          conversation_id: string
          expires_at: string | null
          id: string
          started_at: string | null
          user_id: string
        }
        Insert: {
          conversation_id: string
          expires_at?: string | null
          id?: string
          started_at?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          expires_at?: string | null
          id?: string
          started_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "typing_indicators_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "typing_indicators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_2fa: {
        Row: {
          backup_codes: string[] | null
          created_at: string | null
          enabled: boolean | null
          id: string
          secret: string
          updated_at: string | null
          user_id: string
          verified_at: string | null
        }
        Insert: {
          backup_codes?: string[] | null
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          secret: string
          updated_at?: string | null
          user_id: string
          verified_at?: string | null
        }
        Update: {
          backup_codes?: string[] | null
          created_at?: string | null
          enabled?: boolean | null
          id?: string
          secret?: string
          updated_at?: string | null
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_2fa_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_discount_usage: {
        Row: {
          discount_amount: number
          discount_code_id: string
          id: string
          order_id: string
          used_at: string | null
          user_id: string
        }
        Insert: {
          discount_amount: number
          discount_code_id: string
          id?: string
          order_id: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          discount_amount?: number
          discount_code_id?: string
          id?: string
          order_id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_discount_usage_discount_code_id_fkey"
            columns: ["discount_code_id"]
            isOneToOne: false
            referencedRelation: "discount_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_discount_usage_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_discount_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_interactions: {
        Row: {
          content_id: string
          content_type: string
          created_at: string | null
          id: string
          interaction_type: string
          ip_address: unknown
          location: Json | null
          session_id: string | null
          user_agent: string | null
          user_id: string
          weight: number | null
        }
        Insert: {
          content_id: string
          content_type: string
          created_at?: string | null
          id?: string
          interaction_type: string
          ip_address?: unknown
          location?: Json | null
          session_id?: string | null
          user_agent?: string | null
          user_id: string
          weight?: number | null
        }
        Update: {
          content_id?: string
          content_type?: string
          created_at?: string | null
          id?: string
          interaction_type?: string
          ip_address?: unknown
          location?: Json | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_interactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_moderation_history: {
        Row: {
          action: string
          created_at: string | null
          details: string | null
          expires_at: string | null
          flagged_content_id: string | null
          id: string
          is_active: boolean | null
          moderator_id: string | null
          reason: string
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string | null
          details?: string | null
          expires_at?: string | null
          flagged_content_id?: string | null
          id?: string
          is_active?: boolean | null
          moderator_id?: string | null
          reason: string
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string | null
          details?: string | null
          expires_at?: string | null
          flagged_content_id?: string | null
          id?: string
          is_active?: boolean | null
          moderator_id?: string | null
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_moderation_history_flagged_content_id_fkey"
            columns: ["flagged_content_id"]
            isOneToOne: false
            referencedRelation: "flagged_content"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_moderation_history_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_moderation_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          category_path: unknown
          id: string
          last_updated: string | null
          preference_type: string
          user_id: string
          weight: number | null
        }
        Insert: {
          category_path?: unknown
          id?: string
          last_updated?: string | null
          preference_type: string
          user_id: string
          weight?: number | null
        }
        Update: {
          category_path?: unknown
          id?: string
          last_updated?: string | null
          preference_type?: string
          user_id?: string
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          content_id: string | null
          content_type: string | null
          created_at: string | null
          description: string | null
          evidence_urls: string[] | null
          flagged_content_id: string | null
          id: string
          reason: string
          reported_user_id: string | null
          reporter_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          content_id?: string | null
          content_type?: string | null
          created_at?: string | null
          description?: string | null
          evidence_urls?: string[] | null
          flagged_content_id?: string | null
          id?: string
          reason: string
          reported_user_id?: string | null
          reporter_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          content_id?: string | null
          content_type?: string | null
          created_at?: string | null
          description?: string | null
          evidence_urls?: string[] | null
          flagged_content_id?: string | null
          id?: string
          reason?: string
          reported_user_id?: string | null
          reporter_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_reports_flagged_content_id_fkey"
            columns: ["flagged_content_id"]
            isOneToOne: false
            referencedRelation: "flagged_content"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_strikes: {
        Row: {
          created_at: string | null
          id: string
          last_strike_at: string | null
          permanent_strikes: number | null
          strike_count: number | null
          strike_decay_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          last_strike_at?: string | null
          permanent_strikes?: number | null
          strike_count?: number | null
          strike_decay_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          last_strike_at?: string | null
          permanent_strikes?: number | null
          strike_count?: number | null
          strike_decay_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_strikes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_subscriptions: {
        Row: {
          billing_period: string | null
          cancel_at_period_end: boolean | null
          cancelled_at: string | null
          created_at: string | null
          current_period_end: string
          current_period_start: string
          id: string
          metadata: Json | null
          payment_method_id: string | null
          plan_id: string
          status: string | null
          stripe_subscription_id: string | null
          trial_end: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          billing_period?: string | null
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          current_period_end: string
          current_period_start?: string
          id?: string
          metadata?: Json | null
          payment_method_id?: string | null
          plan_id: string
          status?: string | null
          stripe_subscription_id?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          billing_period?: string | null
          cancel_at_period_end?: boolean | null
          cancelled_at?: string | null
          created_at?: string | null
          current_period_end?: string
          current_period_start?: string
          id?: string
          metadata?: Json | null
          payment_method_id?: string | null
          plan_id?: string
          status?: string | null
          stripe_subscription_id?: string | null
          trial_end?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      viewed_items: {
        Row: {
          id: string
          product_id: string
          user_id: string
          viewed_at: string | null
        }
        Insert: {
          id?: string
          product_id: string
          user_id: string
          viewed_at?: string | null
        }
        Update: {
          id?: string
          product_id?: string
          user_id?: string
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "viewed_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "viewed_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string | null
          description: string | null
          id: string
          metadata: Json | null
          reference_id: string | null
          reference_type: string | null
          status: string | null
          type: string
          wallet_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          reference_type?: string | null
          status?: string | null
          type: string
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string | null
          description?: string | null
          id?: string
          metadata?: Json | null
          reference_id?: string | null
          reference_type?: string | null
          status?: string | null
          type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number | null
          created_at: string | null
          currency: string | null
          id: string
          is_active: boolean | null
          pending_balance: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_active?: boolean | null
          pending_balance?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance?: number | null
          created_at?: string | null
          currency?: string | null
          id?: string
          is_active?: boolean | null
          pending_balance?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      popular_searches: {
        Row: {
          avg_results: number | null
          click_through_rate: number | null
          query_normalized: string | null
          search_count: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      auto_fix_missing_usernames: { Args: never; Returns: number }
      bc_to_usd: { Args: { p_bc_cents: number }; Returns: number }
      bulk_update_stock: {
        Args: { p_seller_id: string; p_updates: Json }
        Returns: Json
      }
      calculate_post_engagement: {
        Args: { p_post_id: string }
        Returns: number
      }
      calculate_profile_completion: {
        Args: { profile_row: Database["public"]["Tables"]["profiles"]["Row"] }
        Returns: number
      }
      calculate_shipping_rate: {
        Args: {
          p_destination_country: string
          p_destination_postal_code: string
          p_order_total: number
          p_seller_id: string
          p_weight_kg: number
        }
        Returns: {
          carrier_code: string
          max_days: number
          method_id: string
          method_name: string
          method_type: string
          min_days: number
          price: number
        }[]
      }
      calculate_trending_products: { Args: never; Returns: undefined }
      calculate_user_preferences: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      can_delete_category: { Args: { cat_id: string }; Returns: Json }
      check_chat_rate_limit: {
        Args: {
          p_conversation_id: string
          p_max_messages?: number
          p_user_id: string
          p_window_seconds?: number
        }
        Returns: boolean
      }
      check_content_for_keywords: {
        Args: { p_content: string }
        Returns: {
          category: string
          keyword: string
          matched: boolean
          severity: string
        }[]
      }
      check_onboarding_required: { Args: never; Returns: Json }
      check_rate_limit: {
        Args: {
          p_action: string
          p_identifier: string
          p_max_requests: number
          p_window_seconds: number
        }
        Returns: {
          allowed: boolean
          remaining: number
          reset_at: string
        }[]
      }
      check_username_available: {
        Args: { username_to_check: string }
        Returns: Json
      }
      cleanup_expired_stories: { Args: never; Returns: number }
      cleanup_old_analytics: {
        Args: { retention_days?: number }
        Returns: number
      }
      cleanup_old_interactions: { Args: never; Returns: undefined }
      cleanup_old_notifications: { Args: never; Returns: number }
      cleanup_old_rate_limits: { Args: never; Returns: undefined }
      cleanup_orphaned_cart_items: { Args: never; Returns: number }
      cleanup_typing_indicators: { Args: never; Returns: number }
      create_notification: {
        Args: {
          p_description?: string
          p_link?: string
          p_metadata?: Json
          p_priority?: string
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      create_service_request: {
        Args: {
          attachments_param?: string[]
          budget_param?: number
          deadline_param?: string
          description_param: string
        }
        Returns: string
      }
      create_shipment: {
        Args: {
          p_buyer_id: string
          p_destination_address: Json
          p_order_id: string
          p_origin_address: Json
          p_package_dimensions: Json
          p_package_weight_kg: number
          p_seller_id: string
          p_shipping_cost: number
          p_shipping_method_id: string
        }
        Returns: Json
      }
      credit_bc: {
        Args: {
          p_amount_cents: number
          p_description?: string
          p_reference_id?: string
          p_reference_type?: string
          p_type: string
          p_user_id: string
        }
        Returns: Json
      }
        debit_bc: {
          Args: {
            p_amount_cents: number
            p_description?: string
            p_reference_id?: string
            p_reference_type?: string
            p_type: string
            p_user_id: string
          }
          Returns: Json
        }
        redeem_gift_card: {
          Args: { p_code: string }
          Returns: Json
        }
      decrement_stock: {
        Args: { product_id: string; quantity: number }
        Returns: undefined
      }
      ensure_bc_wallet: { Args: never; Returns: string }
      ensure_profile_exists: { Args: never; Returns: Json }
      extend_auction_on_late_bid: {
        Args: {
          p_auction_id: string
          p_bid_id: string
          p_extension_seconds?: number
        }
        Returns: Json
      }
      find_orphan_records: {
        Args: never
        Returns: {
          orphan_count: number
          table_name: string
        }[]
      }
      fix_invalid_ratings: { Args: never; Returns: number }
      fix_self_follows: { Args: never; Returns: number }
      flag_content:
        | {
            Args: {
              p_auto_score?: number
              p_content_id: string
              p_content_type: string
              p_flag_reason: string
              p_flag_source: string
              p_reporter_id?: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_auto_score?: number
              p_content_id: string
              p_content_type: string
              p_flag_reason: string
              p_flag_source?: string
              p_reporter_id?: string
            }
            Returns: string
          }
        | {
            Args: {
              p_content_id: string
              p_content_type: string
              p_detection_score?: number
              p_flag_reason: string
              p_flag_source: string
              p_reporter_id?: string
              p_rule_id?: string
            }
            Returns: string
          }
      generate_public_id: { Args: { internal_id: string }; Returns: string }
      generate_username_from_email: { Args: { email: string }; Returns: string }
      get_analytics_summary: {
        Args: { p_end_date: string; p_namespace: string; p_start_date: string }
        Returns: {
          avg_per_day: number
          event_count: number
          event_name: string
          unique_sessions: number
        }[]
      }
      get_bc_balance: { Args: never; Returns: Json }
      get_bc_transactions: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: Json
      }
      get_category_breadcrumb: {
        Args: { p_category_id: string }
        Returns: {
          id: string
          level: number
          name: string
          slug: string
        }[]
      }
      get_category_descendants: {
        Args: { p_root_category_id: string }
        Returns: {
          id: string
          level: number
          name: string
          path: unknown
          slug: string
        }[]
      }
      get_category_item_counts: {
        Args: { cat_id: string }
        Returns: {
          auctions_count: number
          posts_count: number
          products_count: number
          services_count: number
          total_count: number
        }[]
      }
      get_collaborative_recommendations: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          category_path: unknown
          images: string[]
          price: number
          product_id: string
          score: number
          title: string
        }[]
      }
      get_content_based_recommendations: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          category_path: unknown
          images: string[]
          price: number
          product_id: string
          score: number
          title: string
        }[]
      }
      get_conversations_for_user: { Args: { p_user_id: string }; Returns: Json }
      get_enhanced_feed: {
        Args: {
          p_feed_type?: string
          p_limit?: number
          p_offset?: number
          p_user_id: string
        }
        Returns: {
          author_avatar_url: string
          author_display_name: string
          author_id: string
          author_username: string
          comments_count: number
          content: string
          created_at: string
          engagement_score: number
          images: string[]
          is_following: boolean
          likes_count: number
          post_id: string
          product_id: string
          rank_score: number
          type: string
          videos: string[]
          visibility: string
        }[]
      }
      get_featured_listings: {
        Args: {
          p_category_path: string
          p_limit?: number
          p_placement_type: string
        }
        Returns: {
          auction_id: string
          boost_multiplier: number
          id: string
          product_id: string
        }[]
      }
      get_funnel_analysis: {
        Args: { p_funnel_name: string; p_start_date?: string }
        Returns: {
          conversion_rate: number
          sessions: number
          step_name: string
          step_number: number
        }[]
      }
      get_low_stock_products: {
        Args: { p_seller_id: string; p_threshold?: number }
        Returns: {
          current_stock: number
          last_sold_at: string
          product_id: string
          product_title: string
        }[]
      }
      get_moderation_queue: {
        Args: {
          p_content_type?: string
          p_limit?: number
          p_offset?: number
          p_status?: string
        }
        Returns: {
          action_taken: string | null
          auto_detection_score: number | null
          content_id: string
          content_owner_id: string | null
          content_snapshot: Json
          content_type: string
          created_at: string | null
          flag_reason: string
          flag_source: string
          id: string
          priority: number | null
          reporter_id: string | null
          review_notes: string | null
          reviewed_at: string | null
          reviewer_id: string | null
          rule_id: string | null
          status: string | null
          updated_at: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "flagged_content"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_notification_counts: { Args: { p_user_id: string }; Returns: Json }
      get_personalized_feed:
        | {
            Args: { p_limit?: number; p_offset?: number; p_user_id?: string }
            Returns: {
              avatar_url: string
              comments_count: number
              content: string
              created_at: string
              display_name: string
              images: string[]
              likes_count: number
              post_id: string
              score: number
              type: string
              user_id: string
              username: string
            }[]
          }
        | { Args: { p_limit?: number; p_user_id: string }; Returns: Json }
      get_personalized_recommendations: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          product_id: string
          reason: string
          reason_detail: string
          score: number
        }[]
      }
      get_pricing_insights: {
        Args: { current_price_param: number; product_id_param: string }
        Returns: Json
      }
      get_search_suggestions: {
        Args: { max_results?: number; partial_query: string }
        Returns: {
          suggestion: string
          suggestion_type: string
        }[]
      }
      get_seller_dashboard_stats: {
        Args: { p_seller_id: string }
        Returns: Json
      }
      get_seller_earnings_breakdown: {
        Args: {
          p_end_date?: string
          p_seller_id: string
          p_start_date?: string
        }
        Returns: Json
      }
      get_seller_orders_detailed: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_seller_id: string
          p_status?: string
        }
        Returns: {
          buyer_email: string
          buyer_name: string
          created_at: string
          fraud_score: number
          items: Json
          order_id: string
          order_number: string
          order_status: string
          payment_status: string
          shipping_address: Json
          shipping_cost: number
          shipping_status: string
          subtotal: number
          total: number
        }[]
      }
      get_seller_reviews_analytics: {
        Args: { p_seller_id: string }
        Returns: Json
      }
      get_seller_sales_analytics: {
        Args: { p_limit?: number; p_period?: string; p_seller_id: string }
        Returns: {
          avg_order_value: number
          order_count: number
          period_date: string
          total_sales: number
        }[]
      }
      get_seller_top_products: {
        Args: { p_days?: number; p_limit?: number; p_seller_id: string }
        Returns: {
          product_id: string
          product_image: string
          product_title: string
          revenue: number
          units_sold: number
          views: number
        }[]
      }
      get_similar_products: {
        Args: { p_limit?: number; p_product_id: string }
        Returns: {
          category_path: unknown
          images: string[]
          price: number
          product_id: string
          similarity_score: number
          title: string
        }[]
      }
      get_top_products_by_engagement: {
        Args: { p_limit?: number; p_period?: string }
        Returns: {
          cart_adds: number
          engagement_score: number
          product_id: string
          product_title: string
          purchases: number
          views: number
        }[]
      }
      get_trending_content: {
        Args: { content_type: string; limit_count?: number }
        Returns: Json
      }
      get_trending_products:
        | { Args: never; Returns: Json }
        | {
            Args: { p_limit?: number }
            Returns: {
              category_path: unknown
              images: string[]
              price: number
              product_id: string
              purchases_count: number
              title: string
              trending_score: number
              views_count: number
            }[]
          }
      get_trending_recommendations: {
        Args: { p_category_path?: string; p_limit?: number }
        Returns: {
          product_id: string
          reason: string
          score: number
        }[]
      }
      get_user_moderation_summary: {
        Args: { p_user_id: string }
        Returns: Json
      }
      get_user_subscription_status: {
        Args: { p_user_id: string }
        Returns: Json
      }
      increment_stock: {
        Args: { product_id: string; quantity: number }
        Returns: undefined
      }
      is_admin: { Args: { p_user_id?: string }; Returns: boolean }
      is_valid_email: { Args: { email: string }; Returns: boolean }
      is_valid_url: { Args: { url: string }; Returns: boolean }
      is_valid_username: { Args: { username: string }; Returns: boolean }
      mark_messages_read:
        | { Args: { p_conversation_id: string }; Returns: Json }
        | {
            Args: { p_conversation_id: string; p_user_id: string }
            Returns: number
          }
      mark_notifications_read: {
        Args: {
          p_category?: string
          p_notification_ids?: string[]
          p_user_id: string
        }
        Returns: number
      }
      migrate_category_items: {
        Args: {
          actor_id?: string
          source_cat_id: string
          target_cat_id: string
        }
        Returns: Json
      }
      place_auction_bid: {
        Args: { p_amount: number; p_auction_id: string }
        Returns: Json
      }
      process_wallet_transaction:
        | {
            Args: {
              p_amount: number
              p_description: string
              p_reference_id?: string
              p_reference_type?: string
              p_type: string
              p_user_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_amount: number
              p_description: string
              p_reference_id?: string
              p_reference_type?: string
              p_type: string
              p_user_id: string
            }
            Returns: Json
          }
      record_featured_impression: {
        Args: { p_clicked?: boolean; p_featured_id: string }
        Returns: undefined
      }
      record_migration: {
        Args: { p_checksum?: string; p_details?: Json; p_name: string }
        Returns: undefined
      }
      record_rollback: { Args: { p_name: string }; Returns: undefined }
      release_escrow: { Args: { p_order_id: string }; Returns: Json }
      review_flagged_content: {
        Args: {
          p_action: string
          p_action_taken?: string
          p_flag_id: string
          p_notes?: string
          p_reviewer_id: string
        }
        Returns: Json
      }
      run_data_quality_checks: {
        Args: never
        Returns: {
          check_name: string
          details: Json
          status: string
        }[]
      }
      safe_delete_product: {
        Args: { force?: boolean; product_id: string }
        Returns: Json
      }
      safe_delete_user: { Args: { user_id: string }; Returns: Json }
      search_all: {
        Args: { p_limit?: number; p_query: string; p_type?: string }
        Returns: Json
      }
      search_products: {
        Args: {
          max_price?: number
          min_price?: number
          page_num?: number
          page_size?: number
          query_text: string
        }
        Returns: {
          id: string
          price: number
          relevance: number
          title: string
        }[]
      }
      send_notification: {
        Args: {
          p_action_url?: string
          p_category?: string
          p_data?: Json
          p_group_key?: string
          p_image_url?: string
          p_message: string
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      text2ltree: { Args: { "": string }; Returns: unknown }
      track_user_interaction: {
        Args: {
          p_content_id: string
          p_content_type: string
          p_interaction_type: string
          p_ip_address?: unknown
          p_location?: Json
          p_session_id?: string
          p_user_agent?: string
          p_user_id: string
        }
        Returns: undefined
      }
      update_onboarding_status: {
        Args: {
          p_business_country?: string
          p_business_description?: string
          p_business_name?: string
          p_business_website?: string
          p_complete?: boolean
          p_display_name?: string
          p_profile_type?: string
          p_step?: number
          p_username?: string
        }
        Returns: Json
      }
      update_shipment_tracking: {
        Args: {
          p_description: string
          p_location?: string
          p_shipment_id: string
          p_status: string
        }
        Returns: Json
      }
      update_trending_scores: { Args: never; Returns: undefined }
      update_trending_tags: { Args: never; Returns: undefined }
      usd_to_bc: { Args: { p_usd: number }; Returns: number }
      validate_auction_bid: {
        Args: {
          p_auction_id: string
          p_bid_amount: number
          p_bidder_id: string
          p_device_fingerprint?: string
          p_ip_address?: string
        }
        Returns: Json
      }
      validate_category_slug: {
        Args: { exclude_id?: string; new_slug: string; parent_id?: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
