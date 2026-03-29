import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.79.0';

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

// TOTP verification function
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
  return hmac
    .slice(-4)
    .reduce((acc, byte, i) => {
      if (i === 0) return acc | (byte & 0x0f);
      return (acc << 8) | byte;
    }, 0)
    .toString()
    .slice(-6)
    .padStart(6, '0');
}

function base32Decode(encoded: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const bits: number[] = [];
  
  for (const char of encoded.toUpperCase()) {
    const val = alphabet.indexOf(char);
    if (val === -1) continue;
    for (let i = 4; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  }
  
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(
      bits.slice(i, i + 8).reduce((acc, bit, j) => acc | (bit << (7 - j)), 0)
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
    const { token, isSetup } = await req.json();

    if (!token || token.length !== 6) {
      throw new Error('Invalid token format');
    }

    const supabaseClient = createClient(
      requireEnv('SUPABASE_URL'),
      requireEnv('SUPABASE_ANON_KEY'),
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization') ?? '' },
        },
      }
    );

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

    // Check if token is a backup code
    if (twoFA.backup_codes.includes(token.toUpperCase())) {
      // Remove used backup code
      const updatedCodes = twoFA.backup_codes.filter((code: string) => code !== token.toUpperCase());
      await supabaseClient
        .from('user_2fa')
        .update({ backup_codes: updatedCodes })
        .eq('user_id', user.id);

      return new Response(
        JSON.stringify({ verified: true, usedBackupCode: true }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Verify TOTP token
    const verified = await verifyTOTP(twoFA.secret, token);

    if (!verified) {
      return new Response(
        JSON.stringify({ verified: false, error: 'Invalid token' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // If this is during setup, enable 2FA
    if (isSetup) {
      await supabaseClient
        .from('user_2fa')
        .update({ enabled: true })
        .eq('user_id', user.id);
    }

    return new Response(
      JSON.stringify({ verified: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error verifying 2FA token:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage, verified: false }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
