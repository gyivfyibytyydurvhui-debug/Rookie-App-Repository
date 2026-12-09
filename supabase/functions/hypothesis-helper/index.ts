// Supabase Edge Function: suggests a testable rewrite of a tip. Uses the Claude API.
// The key stays on the server:  supabase secrets set ANTHROPIC_API_KEY=...
// Deploy:                        supabase functions deploy hypothesis-helper
//
// Course rule (MNG304 Topic 09): generative AI produces what is plausible, not always what is true,
// so the helper only rewrites the user's own claim into "If X, then Y within Z" form. It never
// judges whether the investment is good and never adds facts or numbers of its own.

const KEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const MODEL = Deno.env.get('ANTHROPIC_MODEL') ?? 'claude-sonnet-5-5';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey' };

const SYSTEM = `You help students on an educational app turn a social-media investment tip into a testable hypothesis.
Rules:
- Output JSON only: {"hypothesis": string, "disconfirmer": string, "ratios": string[]}.
- hypothesis: one sentence of the form "If <condition>, then <measurable result> within <time limit>."
- disconfirmer: one sentence saying what observable result would prove the hypothesis wrong.
- ratios: up to 3 ids from this list that would test it: net-margin, gross-margin, operating-margin, roe, roa, current-ratio, quick-ratio, cash-ratio, debt-to-equity, interest-coverage, net-debt-ebitda, equity-ratio, pe, ps, fcf-yield, asset-turnover, inventory-turnover.
- Never say whether to buy, sell or hold. Never predict prices. Never invent facts, figures or company data.
- If the tip is not about an investment, return {"hypothesis": "", "disconfirmer": "", "ratios": []}.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { claim, asset } = await req.json();
    if (typeof claim !== 'string' || claim.length > 500) throw new Error('Invalid claim');
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 400,
        system: SYSTEM,
        messages: [{ role: 'user', content: `Asset: ${String(asset ?? '').slice(0, 80)}\nTip: ${claim}` }],
      }),
    });
    if (!r.ok) throw new Error(`Claude API ${r.status}`);
    const data = await r.json();
    const text: string = data.content?.find((c: { type: string }) => c.type === 'text')?.text ?? '{}';
    const parsed = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    return new Response(JSON.stringify(parsed), { headers: { ...cors, 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : 'error' }), {
      status: 400,
      headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }
});
