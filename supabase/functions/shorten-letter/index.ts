const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
const AI_GATEWAY_URL = 'https://ai.gateway.lovable.dev/v1/chat/completions';

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { coverLetter } = await req.json();

    if (!coverLetter) {
      return new Response(
        JSON.stringify({ error: 'Cover letter content is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[shorten-letter] Processing request to shorten cover letter');

    const response = await fetch(AI_GATEWAY_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          {
            role: 'system',
            content: `You are an expert at condensing cover letters while preserving their impact. Your task is to shorten cover letters to approximately 50-60% of their original length while:

1. Keeping the opening greeting and closing signature
2. Preserving the most compelling qualifications and achievements
3. Maintaining a professional tone
4. Removing redundant phrases and filler words
5. Focusing on the key value propositions
6. Keeping specific numbers, metrics, and achievements

Output ONLY the shortened cover letter text. Do not add any explanations or commentary.`
          },
          {
            role: 'user',
            content: `Please shorten this cover letter while keeping it professional and impactful:\n\n${coverLetter}`
          }
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[shorten-letter] AI Gateway error:', errorText);
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const shortenedLetter = data.choices?.[0]?.message?.content?.trim();

    if (!shortenedLetter) {
      throw new Error('No content returned from AI');
    }

    console.log('[shorten-letter] Successfully shortened cover letter');

    return new Response(
      JSON.stringify({ shortenedLetter }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('[shorten-letter] Error:', errorMessage);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
