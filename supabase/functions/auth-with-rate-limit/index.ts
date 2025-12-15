import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.79.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MINUTES = 15;
const TIME_WINDOW_MINUTES = 15;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, action, token } = await req.json();

    if (!email || !action) {
      throw new Error('Email and action are required');
    }

    // Use service role for rate limit checks
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const identifier = email.toLowerCase();
    const now = new Date();

    // Check rate limit for password-based actions
    if (action === 'signin' || action === 'signup') {
      if (!password) {
        throw new Error('Password is required for this action');
      }

      const { data: rateLimit } = await supabaseAdmin
        .from('auth_rate_limits')
        .select('*')
        .eq('identifier', identifier)
        .single();

      if (rateLimit) {
        // Check if blocked
        if (rateLimit.blocked_until && new Date(rateLimit.blocked_until) > now) {
          const minutesLeft = Math.ceil(
            (new Date(rateLimit.blocked_until).getTime() - now.getTime()) / 60000
          );
          return new Response(
            JSON.stringify({
              error: `Too many failed attempts. Please try again in ${minutesLeft} minute(s).`,
              blocked: true,
            }),
            {
              status: 429,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        // Check if within time window
        const firstAttempt = new Date(rateLimit.first_attempt_at);
        const minutesSinceFirst = (now.getTime() - firstAttempt.getTime()) / 60000;

        if (minutesSinceFirst > TIME_WINDOW_MINUTES) {
          // Reset counter
          await supabaseAdmin
            .from('auth_rate_limits')
            .update({
              attempt_count: 1,
              first_attempt_at: now.toISOString(),
              last_attempt_at: now.toISOString(),
              blocked_until: null,
            })
            .eq('identifier', identifier);
        } else if (rateLimit.attempt_count >= MAX_ATTEMPTS) {
          // Block user
          const blockedUntil = new Date(now.getTime() + BLOCK_DURATION_MINUTES * 60000);
          await supabaseAdmin
            .from('auth_rate_limits')
            .update({
              blocked_until: blockedUntil.toISOString(),
              last_attempt_at: now.toISOString(),
            })
            .eq('identifier', identifier);

          return new Response(
            JSON.stringify({
              error: `Too many failed attempts. Account blocked for ${BLOCK_DURATION_MINUTES} minutes.`,
              blocked: true,
            }),
            {
              status: 429,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }
      }
    }

    // Attempt authentication
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    let authResult;
    if (action === 'signin') {
      authResult = await supabase.auth.signInWithPassword({ email, password });
    } else if (action === 'signup') {
      authResult = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${req.headers.get('origin')}/`,
        },
      });
    } else if (action === 'otp') {
      authResult = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${req.headers.get('origin')}/`,
        },
      });
    } else if (action === 'verify-2fa') {
      if (!token) {
        throw new Error('Token is required for 2FA verification');
      }
      // Assuming 2FA verification logic here - integrate with existing verify-2fa-token function if needed
      // For now, placeholder - in production, call the verify function
      authResult = { data: { user: null, session: null }, error: null }; // Placeholder
    } else {
      throw new Error('Invalid action');
    }

    if (authResult.error) {
      // Increment failure count for password actions
      if (action === 'signin' || action === 'signup') {
        const { data: rateLimit } = await supabaseAdmin
          .from('auth_rate_limits')
          .select('*')
          .eq('identifier', identifier)
          .single();

        if (rateLimit) {
          await supabaseAdmin
            .from('auth_rate_limits')
            .update({
              attempt_count: rateLimit.attempt_count + 1,
              last_attempt_at: now.toISOString(),
            })
            .eq('identifier', identifier);
        } else {
          await supabaseAdmin
            .from('auth_rate_limits')
            .insert({
              identifier,
              attempt_count: 1,
              first_attempt_at: now.toISOString(),
              last_attempt_at: now.toISOString(),
            });
        }
      }

      return new Response(
        JSON.stringify({ error: authResult.error.message }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Success - reset rate limit for password actions
    if (action === 'signin' || action === 'signup') {
      const { data: rateLimit } = await supabaseAdmin
        .from('auth_rate_limits')
        .select('*')
        .eq('identifier', identifier)
        .single();

      if (rateLimit) {
        await supabaseAdmin
          .from('auth_rate_limits')
          .delete()
          .eq('identifier', identifier);
      }
    }

    return new Response(
      JSON.stringify({
        user: authResult.data.user,
        session: authResult.data.session,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Auth error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});