import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const FREE_CREDITS_PER_DAY = 5;
const RESET_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const adminSecretKey = Deno.env.get('ADMIN_SECRET_KEY');
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get client IP from headers (Railway/Cloudflare pass this)
    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const ip = forwarded?.split(',')[0]?.trim() || realIp || 'unknown';

    console.log(`[check-credits] Request from IP: ${ip}`);

    const { action, adminKey } = await req.json();

    // Check for admin bypass
    const isAdmin = adminSecretKey && adminKey && adminKey === adminSecretKey;
    
    if (isAdmin) {
      console.log(`[check-credits] Admin access granted`);
      return new Response(JSON.stringify({
        success: true,
        isAdmin: true,
        creditsUsed: 0,
        creditsRemaining: 999,
        resetTimestamp: null,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    if (action === 'get') {
      // Get current credit status for this IP
      const { data, error } = await supabase
        .from('credit_usage')
        .select('*')
        .eq('ip_address', ip)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('[check-credits] DB error:', error);
        throw error;
      }

      // No record found - fresh user
      if (!data) {
        return new Response(JSON.stringify({
          creditsUsed: 0,
          creditsRemaining: FREE_CREDITS_PER_DAY,
          resetTimestamp: null,
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      const now = Date.now();
      const firstCreditAt = new Date(data.first_credit_at).getTime();
      const resetTimestamp = firstCreditAt + RESET_INTERVAL_MS;

      // Check if credits should be reset
      if (now >= resetTimestamp) {
        // Reset credits
        await supabase
          .from('credit_usage')
          .delete()
          .eq('ip_address', ip);

        console.log(`[check-credits] Reset credits for IP: ${ip}`);

        return new Response(JSON.stringify({
          creditsUsed: 0,
          creditsRemaining: FREE_CREDITS_PER_DAY,
          resetTimestamp: null,
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      return new Response(JSON.stringify({
        creditsUsed: data.credits_used,
        creditsRemaining: FREE_CREDITS_PER_DAY - data.credits_used,
        resetTimestamp,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    } else if (action === 'use') {
      // Attempt to use a credit
      const { data: existing } = await supabase
        .from('credit_usage')
        .select('*')
        .eq('ip_address', ip)
        .single();

      const now = Date.now();

      if (existing) {
        const firstCreditAt = new Date(existing.first_credit_at).getTime();
        const resetTimestamp = firstCreditAt + RESET_INTERVAL_MS;

        // Check if should reset
        if (now >= resetTimestamp) {
          // Reset and use first credit
          await supabase
            .from('credit_usage')
            .update({ credits_used: 1, first_credit_at: new Date().toISOString() })
            .eq('ip_address', ip);

          console.log(`[check-credits] Reset and used credit for IP: ${ip}`);

          return new Response(JSON.stringify({
            success: true,
            creditsUsed: 1,
            creditsRemaining: FREE_CREDITS_PER_DAY - 1,
            resetTimestamp: now + RESET_INTERVAL_MS,
          }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Check if user has credits left
        if (existing.credits_used >= FREE_CREDITS_PER_DAY) {
          console.log(`[check-credits] No credits left for IP: ${ip}`);
          return new Response(JSON.stringify({
            success: false,
            creditsUsed: existing.credits_used,
            creditsRemaining: 0,
            resetTimestamp,
          }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Use a credit
        const newCreditsUsed = existing.credits_used + 1;
        await supabase
          .from('credit_usage')
          .update({ credits_used: newCreditsUsed })
          .eq('ip_address', ip);

        console.log(`[check-credits] Used credit for IP: ${ip}, now at ${newCreditsUsed}/${FREE_CREDITS_PER_DAY}`);

        return new Response(JSON.stringify({
          success: true,
          creditsUsed: newCreditsUsed,
          creditsRemaining: FREE_CREDITS_PER_DAY - newCreditsUsed,
          resetTimestamp,
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      } else {
        // First credit for this IP
        await supabase
          .from('credit_usage')
          .insert({ ip_address: ip, credits_used: 1 });

        console.log(`[check-credits] First credit for IP: ${ip}`);

        return new Response(JSON.stringify({
          success: true,
          creditsUsed: 1,
          creditsRemaining: FREE_CREDITS_PER_DAY - 1,
          resetTimestamp: now + RESET_INTERVAL_MS,
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

    } else if (action === 'refund') {
      // Refund a credit
      const { data: existing } = await supabase
        .from('credit_usage')
        .select('*')
        .eq('ip_address', ip)
        .single();

      if (existing && existing.credits_used > 0) {
        const newCreditsUsed = existing.credits_used - 1;
        
        if (newCreditsUsed === 0) {
          await supabase
            .from('credit_usage')
            .delete()
            .eq('ip_address', ip);
        } else {
          await supabase
            .from('credit_usage')
            .update({ credits_used: newCreditsUsed })
            .eq('ip_address', ip);
        }

        console.log(`[check-credits] Refunded credit for IP: ${ip}`);

        return new Response(JSON.stringify({
          success: true,
          creditsUsed: newCreditsUsed,
          creditsRemaining: FREE_CREDITS_PER_DAY - newCreditsUsed,
        }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }

      return new Response(JSON.stringify({
        success: false,
        message: 'No credits to refund',
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[check-credits] Error:', errorMessage);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
