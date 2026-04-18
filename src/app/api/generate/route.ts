import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();

    const prompt = `You are an expert sales leader and revenue operations consultant. Generate a comprehensive, actionable Sales Playbook for:

Company: ${inputs.company_name || "Not specified"}
Product: ${inputs.product_name || "Not specified"}
Target Customer (ICP): ${inputs.target_customer || "Not specified"}
Sales Methodology: ${inputs.sales_methodology || "Not specified"}
Pricing Tiers: ${inputs.pricing_tiers || "Not specified"}
Common Objections: ${inputs.common_objections || "Not specified"}
Closing Techniques: ${inputs.closing_techniques || "Not specified"}
Sales Cycle: ${inputs.sales_cycle || "Not specified"}

Please generate a complete sales playbook including ALL of the following sections:

1. EXECUTIVE SUMMARY — Overview of the playbook purpose and sales motion

2. IDEAL CUSTOMER PROFILE (ICP) — Detailed definition of the perfect target customer including: company characteristics, role/title of buyer, pain points, budget authority, timeline

3. SALES METHODOLOGY FRAMEWORK — How the sales team should approach each deal using ${inputs.sales_methodology || "your chosen methodology"}, broken into clear stages

4. SALES STAGE DEFINITIONS — 5-7 deal stages (e.g., Prospecting, Qualification, Discovery, Demo, Proposal, Negotiation, Close) with:
   - Entry criteria (what must be true to enter this stage)
   - Key activities in this stage
   - Desired outcomes before moving to next stage
   - Typical duration

5. DISCOVERY QUESTIONS — Essential questions to ask in discovery for each ICP dimension (situation, problem, impact, payoff)

6. OBJECTION HANDLING PLAYBOOK — For each common objection listed, provide:
   - The objection verbatim
   - Acknowledge / Empathize statement
   - Reframe / Respond statement
   - Ask / Assert to move forward
   Format as a structured table

7. DEMO / PRESENTATION PLAYBOOK — Key points to cover, how to tailor to the ICP, common questions during demos

8. PRICING & PACKAGING GUIDE — How to position each pricing tier, recommended tier for each ICP segment, discount authority levels

9. CLOSING TECHNIQUES — Specific closing methods with exact language to use, including ${inputs.closing_techniques || "recommended closing approaches"}

10. SALES TOOLS & RESOURCES — What collateral, templates, and tools reps should use at each stage

Format professionally with clear headings, tables where appropriate, and actionable language sales reps can actually use.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "API key not configured" }, { status: 500 });

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 3500 }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `API error: ${response.status} - ${err}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No output generated." });
  } catch (err: unknown) {
    console.error("Sales playbook error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
