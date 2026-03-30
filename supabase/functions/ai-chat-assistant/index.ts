import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.79.0'

const allowedOrigins = [
  'http://localhost:8080',
  'http://localhost:8081',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:8081',
  'https://bor.cooyta.com',
]

function buildCorsHeaders(origin: string | null) {
  const allowOrigin = origin && allowedOrigins.includes(origin) ? origin : allowedOrigins[0]

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}

function requireEnv(name: string) {
  const value = Deno.env.get(name)
  if (!value) {
    throw new Error(`${name} is not configured`)
  }

  return value
}

serve(async (req) => {
  const corsHeaders = buildCorsHeaders(req.headers.get('origin'))

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { messages, conversationId } = await req.json()
    
    if (!messages || !Array.isArray(messages)) {
      throw new Error('Messages array is required')
    }

    const authorization = req.headers.get('Authorization')
    if (!authorization) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Get auth user
    const supabase = createClient(
      requireEnv('SUPABASE_URL'),
      requireEnv('SUPABASE_ANON_KEY'),
      {
        global: {
          headers: { Authorization: authorization },
        },
      },
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // Load conversation context if conversationId provided
    let contextMessages = [];
    if (conversationId) {
      const { data: context } = await supabase
        .from('ai_chat_sessions')
        .select('context')
        .eq('conversation_id', conversationId)
        .eq('user_id', user.id)
        .single();

      if (context?.context) {
        contextMessages = context.context;
      }
    }

    // Call Cooyta AI
    const response = await fetch('https://ai.gateway.cooyta.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${requireEnv('COOyta_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `You are a helpful AI shopping assistant. You help users find products, answer questions about orders, and provide personalized recommendations. Be friendly, concise, and helpful. If a user asks about specific products or orders, acknowledge that you don't have access to their actual data but can provide general guidance.`,
          },
          ...contextMessages,
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          {
            status: 429,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to continue.' }),
          {
            status: 402,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error('AI gateway error');
    }

    // Update context in database
    if (conversationId) {
      const updatedContext = [...contextMessages, ...messages];
      const { data: existing } = await supabase
        .from('ai_chat_sessions')
        .select('id')
        .eq('conversation_id', conversationId)
        .eq('user_id', user.id)
        .single();

      if (existing) {
        await supabase
          .from('ai_chat_sessions')
          .update({ context: updatedContext.slice(-20) }) // Keep last 20 messages
          .eq('id', existing.id);
      } else {
        await supabase
          .from('ai_chat_sessions')
          .insert({
            user_id: user.id,
            conversation_id: conversationId,
            context: updatedContext.slice(-20),
          });
      }
    }

    // Return streaming response
    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    })
  } catch (error) {
    console.error('AI chat error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
