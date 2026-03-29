import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.79.0';

const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MINUTES = 15;
const TIME_WINDOW_MINUTES = 15;

function getAllowedOrigins(): string[] {
  const configuredOrigins = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const defaultOrigins = [
    Deno.env.get('APP_URL'),
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:8080',
    'http://localhost:8081',
  ].filter((origin): origin is string => Boolean(origin));

  return [...new Set([...configuredOrigins, ...defaultOrigins])];
}

function buildCorsHeaders(req: Request) {
  const origin = req.headers.get('origin');
  const allowedOrigins = getAllowedOrigins();
  const allowOrigin = origin && allowedOrigins.includes(origin)
    ? origin
    : (allowedOrigins[0] ?? 'http://localhost:8081');

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}

function requireEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) {
    throw new Error(`${name} is not configured`);
  }

  return value;
}

function getRedirectUrl(req: Request): string {
  const origin = req.headers.get('origin');

  if (origin && getAllowedOrigins().includes(origin)) {
    return `${origin}/auth/callback`;
  }

  const appUrl = Deno.env.get('APP_URL');
  if (appUrl) {
    return `${appUrl.replace(/\/$/, '')}/auth/callback`;
  }

  throw new Error('No allowed redirect origin is configured');
}

async function verifyTOTP(secret: string, token: string): Promise<boolean> {
  const time = Math.floor(Date.now() / 1000 / 30);

  for (let i = -1; i <= 1; i++) {
    const generated = await generateTOTP(secret, time + i);
    if (generated === token) {
      return true;
    }
  }

  return false;
}

async function generateTOTP(secret: string, time: number): Promise<string> {
  const key = base32Decode(secret);
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setUint32(4, time, false);

  const hmac = await hmacSha1(key, new Uint8Array(buffer));
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = (
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  );

  return (binary % 1_000_000).toString().padStart(6, '0');
}

function base32Decode(encoded: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits: number[] = [];

  for (const char of encoded.toUpperCase()) {
    const value = alphabet.indexOf(char);
    if (value === -1) {
      continue;
    }

    for (let i = 4; i >= 0; i--) {
      bits.push((value >> i) & 1);
    }
  }

  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(
      bits.slice(i, i + 8).reduce((acc, bit, bitIndex) => {
        return acc | (bit << (7 - bitIndex));
      }, 0)
    );
  }

  return new Uint8Array(bytes);
}

async function hmacSha1(key: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  const blockSize = 64;
  let processedKey = key;

  if (key.length > blockSize) {
    const hash = await crypto.subtle.digest('SHA-1', key.buffer as ArrayBuffer);
    processedKey = new Uint8Array(hash);
  }

  const paddedKey = new Uint8Array(blockSize);
  paddedKey.set(processedKey);

  const ipad = new Uint8Array(blockSize);
  const opad = new Uint8Array(blockSize);

  for (let i = 0; i < blockSize; i++) {
    ipad[i] = paddedKey[i] ^ 0x36;
    opad[i] = paddedKey[i] ^ 0x5c;
  }

  const innerData = new Uint8Array([...ipad, ...message]);
  const innerHash = await crypto.subtle.digest('SHA-1', innerData.buffer as ArrayBuffer);

  const outerData = new Uint8Array([...opad, ...new Uint8Array(innerHash)]);
  const outerHash = await crypto.subtle.digest('SHA-1', outerData.buffer as ArrayBuffer);

  return new Uint8Array(outerHash);
}

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, password, action, token } = await req.json();

    if (!action) {
      throw new Error('Action is required');
    }

    if (action !== 'verify-2fa' && !email) {
      throw new Error('Email is required');
    }

    const supabaseUrl = requireEnv('SUPABASE_URL');
    const supabaseServiceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseAnonKey = requireEnv('SUPABASE_ANON_KEY');

    const supabaseAdmin = createClient(
      supabaseUrl,
      supabaseServiceRoleKey
    );

    const identifier = email?.toLowerCase();
    const now = new Date();

    if ((action === 'signin' || action === 'signup') && identifier) {
      if (!password) {
        throw new Error('Password is required for this action');
      }

      const { data: rateLimit } = await supabaseAdmin
        .from('auth_rate_limits')
        .select('*')
        .eq('identifier', identifier)
        .maybeSingle();

      if (rateLimit) {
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

        const firstAttempt = new Date(rateLimit.first_attempt_at);
        const minutesSinceFirst = (now.getTime() - firstAttempt.getTime()) / 60000;

        if (minutesSinceFirst > TIME_WINDOW_MINUTES) {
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

    const supabaseClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
      action === 'verify-2fa'
        ? {
            global: {
              headers: {
                Authorization: req.headers.get('Authorization') ?? '',
              },
            },
          }
        : undefined
    );

    let authResult;
    if (action === 'signin') {
      authResult = await supabaseClient.auth.signInWithPassword({ email, password });
    } else if (action === 'signup') {
      authResult = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: getRedirectUrl(req),
        },
      });
    } else if (action === 'otp') {
      authResult = await supabaseClient.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: getRedirectUrl(req),
        },
      });
    } else if (action === 'verify-2fa') {
      if (!token) {
        throw new Error('Token is required for 2FA verification');
      }

      const {
        data: { user },
        error: userError,
      } = await supabaseClient.auth.getUser();

      if (userError || !user) {
        throw new Error('Unauthorized');
      }

      const { data: twoFA, error: twoFAError } = await supabaseClient
        .from('user_2fa')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (twoFAError || !twoFA) {
        throw new Error('2FA not set up');
      }

      const backupCodes = Array.isArray(twoFA.backup_codes) ? twoFA.backup_codes : [];
      const normalizedToken = token.toUpperCase();

      if (backupCodes.includes(normalizedToken)) {
        const updatedCodes = backupCodes.filter((code: string) => code !== normalizedToken);
        await supabaseClient
          .from('user_2fa')
          .update({ backup_codes: updatedCodes })
          .eq('user_id', user.id);

        authResult = {
          data: {
            user,
            session: null,
            verified: true,
            usedBackupCode: true,
          },
          error: null,
        };
      } else {
        const verified = await verifyTOTP(twoFA.secret, token);
        if (!verified) {
          return new Response(
            JSON.stringify({ error: 'Invalid token', verified: false }),
            {
              status: 400,
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            }
          );
        }

        authResult = {
          data: {
            user,
            session: null,
            verified: true,
          },
          error: null,
        };
      }
    } else {
      throw new Error('Invalid action');
    }

    if (authResult.error) {
      if ((action === 'signin' || action === 'signup') && identifier) {
        const { data: rateLimit } = await supabaseAdmin
          .from('auth_rate_limits')
          .select('*')
          .eq('identifier', identifier)
          .maybeSingle();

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

    if ((action === 'signin' || action === 'signup') && identifier) {
      const { data: rateLimit } = await supabaseAdmin
        .from('auth_rate_limits')
        .select('*')
        .eq('identifier', identifier)
        .maybeSingle();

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
        verified: authResult.data.verified ?? undefined,
        usedBackupCode: authResult.data.usedBackupCode ?? undefined,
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
