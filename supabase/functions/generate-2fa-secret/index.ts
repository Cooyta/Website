import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.79.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Generate a random base32 secret
function generateSecret(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let secret = '';
  const array = new Uint8Array(20);
  crypto.getRandomValues(array);
  for (let i = 0; i < array.length; i++) {
    secret += chars[array[i] % chars.length];
  }
  return secret;
}

// Generate backup codes
function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 8; i++) {
    const array = new Uint8Array(4);
    crypto.getRandomValues(array);
    const code = Array.from(array)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
    codes.push(code);
  }
  return codes;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    // Check if 2FA is already set up
    const { data: existing } = await supabase
      .from('user_2fa')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (existing && existing.enabled) {
      return new Response(
        JSON.stringify({ error: '2FA is already enabled' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const secret = generateSecret();
    const backupCodes = generateBackupCodes();

    // Store the secret (not enabled yet)
    if (existing) {
      await supabase
        .from('user_2fa')
        .update({ secret, backup_codes: backupCodes, enabled: false })
        .eq('user_id', user.id);
    } else {
      await supabase
        .from('user_2fa')
        .insert({ user_id: user.id, secret, backup_codes: backupCodes, enabled: false });
    }

    // Generate otpauth URL for QR code
    const otpauthUrl = `otpauth://totp/Bor:${user.email}?secret=${secret}&issuer=Bor`;

    return new Response(
      JSON.stringify({ secret, otpauthUrl, backupCodes }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error generating 2FA secret:', error);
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