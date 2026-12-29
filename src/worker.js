/**
 * Funtek Read-Only Remote MCP Server (Cloudflare Workers)
 * Protocol: MCP Streamable HTTP (JSON-RPC 2.0, 2025-03-26)
 * Storefront: https://stonefuntek.com
 *
 * Exposes 6 public read-only B2B procurement tools for external AI agents
 * (ChatGPT, Claude, Cursor, enterprise sourcing agents) without requiring
 * an open browser tab. Hands final inquiries back to stonefuntek.com/pages/request-for-quote.
 */

const STORE = "https://stonefuntek.com";
const SERVER_INFO = { name: "funtek-sintered-stone-mcp", version: "1.0.0" };
const PROTOCOL_VERSION = "2025-03-26";

const FORMATS = {
  "1000x3000x3": { w: 1000, l: 3000, t: 3, m2: 3.0, kg: 25.5, packing: "Project-specific (bare 3mm)" },
  "1200x2800x6": { w: 1200, l: 2800, t: 6, m2: 3.36, kg: 45.0, packing: "20GP / 40HQ factory tables" },
  "1600x3200x6": { w: 1600, l: 3200, t: 6, m2: 5.12, kg: 75.3, packing: "Project-specific" },
  "800x2600x9":  { w: 800,  l: 2600, t: 9, m2: 2.08, kg: 40.0, packing: "20GP / 40HQ factory tables" },
  "900x2600x9":  { w: 900,  l: 2600, t: 9, m2: 2.34, kg: 43.0, packing: "20GP / 40HQ factory tables" },
  "1200x2400x9": { w: 1200, l: 2400, t: 9, m2: 2.88, kg: 55.0, packing: "20GP / 40HQ factory tables" },
  "1200x2700x9": { w: 1200, l: 2700, t: 9, m2: 3.24, kg: 63.0, packing: "20GP / 40HQ factory tables" },
  "1600x3200x9": { w: 1600, l: 3200, t: 9, m2: 5.12, kg: 95.0, packing: "20GP / 40HQ factory tables" },
  "1200x2700x12":{ w: 1200, l: 2700, t: 12, m2: 3.24, kg: 83.0, packing: "20GP / 40HQ factory tables" },
  "1600x3200x12":{ w: 1600, l: 3200, t: 12, m2: 5.12, kg: 134.0, packing: "20GP / 40HQ factory tables" },
  "1800x3200x12":{ w: 1800, l: 3200, t: 12, m2: 5.76, kg: 150.0, packing: "Frame data; project container plan" },
  "1600x3200x15":{ w: 1600, l: 3200, t: 15, m2: 5.12, kg: 168.0, packing: "20GP / 40HQ factory tables" },
  "1600x3200x20":{ w: 1600, l: 3200, t: 20, m2: 5.12, kg: 250.9, packing: "Project-specific" }
};

const WASTE_PRESETS = { simple: 5, standard: 10, cutouts: 12, bookmatch: 15, facade: 20 };

const BENCHMARKS_2026 = {
  "6mm": { fob: [16, 26], landed_20gp: [24, 38] },
  "9mm": { fob: [19, 32], landed_20gp: [30, 48] },
  "12mm_standard": { fob: [22, 38], landed_20gp: [35, 58] },
  "12mm_full_body": { fob: [30, 48], landed_20gp: [45, 72] },
  "20mm": { fob: [38, 65], landed_20gp: [58, 98] }
};

const TOOLS = [
  {
    name: "funtek_search_catalog",
    description: "Search Funtek's live public sintered stone catalog (354 products: 3mm–20mm slabs, washbasins, shower trays) by English keyword or collection handle.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "English keyword (e.g. 'calacatta gold', 'travertine', '3mm', 'pure white')" },
        collection: { type: "string", description: "Optional collection handle (e.g. '3mm-ultra-thin-sintered-stone', 'marble-look-sintered-stone', 'full-body-sintered-stone', 'bookmatched-sintered-stone-slabs')" },
        limit: { type: "integer", minimum: 1, maximum: 12, default: 6 }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: true }
  },
  {
    name: "funtek_estimate_slabs",
    description: "Calculate whole slabs, waste allowance, ordered area, reference net weight (kg), and 300 m² MOQ comparison for any of Funtek's 13 standard slab formats.",
    inputSchema: {
      type: "object",
      required: ["format"],
      properties: {
        format: { type: "string", enum: Object.keys(FORMATS), description: "Standard slab format WxLxT in mm" },
        area_m2: { type: "number", exclusiveMinimum: 0, description: "Net project area in square metres" },
        area_ft2: { type: "number", exclusiveMinimum: 0, description: "Net project area in square feet" },
        slabs: { type: "integer", minimum: 1, description: "Explicit whole slab count (no waste added)" },
        layout: { type: "string", enum: Object.keys(WASTE_PRESETS), description: "Waste preset: simple(5%), standard(10%), cutouts(12%), bookmatch(15%), facade(20%)" },
        waste_percent: { type: "number", minimum: 0, maximum: 100, description: "Explicit waste percentage (mutually exclusive with layout)" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_budget_estimate",
    description: "Calculate B2B sintered stone planning budget using buyer-supplied unit price or Funtek's published 2026 FOB / 20GP landed category reference ranges. Planning figures only, not an official quote.",
    inputSchema: {
      type: "object",
      required: ["ordered_m2"],
      properties: {
        ordered_m2: { type: "number", exclusiveMinimum: 0 },
        category: { type: "string", enum: Object.keys(BENCHMARKS_2026), description: "Thickness category when using 2026 reference benchmarks" },
        unit_price: { type: "number", exclusiveMinimum: 0, description: "Buyer-supplied rate per m²" },
        currency: { type: "string", default: "USD", description: "3-letter uppercase ISO currency code" },
        freight_total: { type: "number", minimum: 0 },
        insurance: { type: "number", minimum: 0 },
        import_charges: { type: "number", minimum: 0 },
        inland: { type: "number", minimum: 0 },
        processing: { type: "number", minimum: 0 }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_export_terms",
    description: "Return Funtek's official B2B MOQ, whole-slab MOQ by format, free 100×200mm sample policy, production lead times, Incoterms (EXW/FOB/CIF/DDP), payment terms, and export ports.",
    inputSchema: {
      type: "object",
      properties: {
        format: { type: "string", enum: Object.keys(FORMATS), description: "Optional slab format to compute exact whole slabs for 300 m² MOQ" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_technical_overview",
    description: "Return Funtek's published range/specimen physical & mechanical properties (water absorption, flexural/breaking strength, Mohs hardness, slip, chemical/stain/frost/UV/thermal/fire) for bare 3mm panels or standard 6–20mm slabs. Reference only, not third-party certification.",
    inputSchema: {
      type: "object",
      properties: {
        series: { type: "string", enum: ["3mm_ultra_thin", "standard_6_to_20mm"], default: "standard_6_to_20mm" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_build_rfq_handoff",
    description: "Generate a structured, copy-ready B2B RFQ or sample request brief and return Funtek's official RFQ page URL for manual buyer submission. Never collects personal contact info or auto-submits.",
    inputSchema: {
      type: "object",
      required: ["intent"],
      properties: {
        intent: { type: "string", enum: ["quote", "sample", "stock", "freight", "bulk", "custom", "consultation"] },
        product_name: { type: "string" },
        format: { type: "string", enum: Object.keys(FORMATS) },
        slabs: { type: "integer", minimum: 1 },
        area_m2: { type: "number", exclusiveMinimum: 0 },
        application: { type: "string" },
        term: { type: "string", enum: ["EXW", "FOB", "CIF", "DDP"] },
        destination_port: { type: "string", description: "City or port name only (no street address)" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  }
];

const round = (n, d = 2) => {
  const f = 10 ** d;
  const s = Math.abs(n) * f;
  if (!Number.isFinite(s) || s > Number.MAX_SAFE_INTEGER) return n;
  const h = Math.floor(s) + 0.5;
  const adj = Math.abs(h - s) <= Number.EPSILON * s * 2 ? h : s;
  return (Math.sign(n) * Math.floor(adj + 0.5)) / f;
};

async function handleTool(name, args = {}) {
  switch (name) {
    case "funtek_search_catalog": {
      const limit = Math.min(Math.max(Number(args.limit) || 6, 1), 12);
      const col = args.collection ? `/collections/${encodeURIComponent(args.collection)}/products.json?limit=250` : "/products.json?limit=250";
      const resp = await fetch(STORE + col, { headers: { Accept: "application/json" } });
      if (!resp.ok) throw new Error(`Storefront fetch failed (${resp.status})`);
      const json = await resp.json();
      const tokens = String(args.query || "").toLowerCase().split(/\s+/).filter(Boolean);
      const matches = (json.products || []).filter((p) => {
        if (!tokens.length) return true;
        const hay = [p.title, p.handle, p.product_type, ...(p.tags || []), ...(p.variants || []).map((v) => v.title)].join(" ").toLowerCase();
        return tokens.every((t) => hay.includes(t));
      });
      return {
        total_matches: matches.length,
        source: STORE + col,
        items: matches.slice(0, limit).map((p) => ({
          product: p.handle,
          name: p.title,
          url: `${STORE}/products/${p.handle}`,
          variants: (p.variants || []).slice(0, 12).map((v) => ({
            variant_id: String(v.id),
            title: v.title,
            web_orderable: Boolean(v.available)
          }))
        })),
        notice: "Public B2B catalog listing. Placeholder prices are omitted; request an official written quotation for project pricing."
      };
    }

    case "funtek_estimate_slabs": {
      const f = FORMATS[args.format];
      if (!f) throw new Error("Unsupported format.");
      const sources = [args.area_m2, args.area_ft2, args.slabs].filter((v) => v !== undefined);
      if (sources.length !== 1) throw new Error("Provide exactly one of area_m2, area_ft2, or slabs.");
      if (args.layout && args.waste_percent !== undefined) throw new Error("Provide either layout or waste_percent, not both.");
      if (args.slabs && (args.layout || (args.waste_percent || 0) > 0)) throw new Error("Do not add waste to an explicit whole slab count.");

      const wastePct = args.layout ? WASTE_PRESETS[args.layout] : (args.waste_percent || 0);
      const netM2 = args.slabs ? round(args.slabs * f.m2, 4) : (args.area_m2 !== undefined ? args.area_m2 : round(args.area_ft2 * 0.09290304, 4));
      const plannedM2 = args.slabs ? netM2 : round(netM2 * (1 + wastePct / 100), 4);
      const slabs = args.slabs || Math.ceil(plannedM2 / f.m2);
      const orderedM2 = round(slabs * f.m2, 4);
      const moqSlabs = Math.ceil(300 / f.m2);
      return {
        format_mm: `${f.w} × ${f.l} × ${f.t}`,
        slab_m2: f.m2,
        net_area_m2: netM2,
        waste_percent: wastePct,
        planned_m2: plannedM2,
        slabs,
        ordered_m2: orderedM2,
        surplus_m2: round(orderedM2 - netM2, 4),
        approx_net_kg: round(slabs * f.kg, 1),
        standard_moq_m2: 300,
        whole_slabs_for_standard_moq: moqSlabs,
        below_standard_moq: orderedM2 < 300,
        packing_reference: f.packing,
        calculator_url: `${STORE}/pages/sintered-stone-area-calculator`
      };
    }

    case "funtek_budget_estimate": {
      const m2 = args.ordered_m2;
      const currency = (args.currency || "USD").toUpperCase();
      const extras = (args.freight_total || 0) + (args.insurance || 0) + (args.import_charges || 0) + (args.inland || 0) + (args.processing || 0);
      const unpriced = ["freight_total", "insurance", "import_charges", "inland", "processing"].filter((k) => args[k] === undefined);

      if (args.unit_price !== undefined) {
        const material = round(m2 * args.unit_price, 2);
        const total = round(material + extras, 2);
        return {
          currency,
          ordered_m2: m2,
          basis: "buyer_supplied_unit_price",
          scenarios: [{ per_m2: args.unit_price, material, known_extras: round(extras, 2), sum_of_known_items: total, known_per_ordered_m2: round(total / m2, 2) }],
          unpriced,
          official_quote: false,
          rfq_url: `${STORE}/pages/request-for-quote`
        };
      }
      const bench = BENCHMARKS_2026[args.category];
      if (!bench) {
        return {
          currency: "USD",
          ordered_m2: m2,
          basis: "project_quote_required",
          scenarios: [],
          unpriced: ["unit_price", ...unpriced],
          notice: "3mm and 15mm slabs do not have a fixed category benchmark; supply a unit_price or request an official quote.",
          official_quote: false,
          rfq_url: `${STORE}/pages/request-for-quote`
        };
      }
      return {
        currency: "USD",
        ordered_m2: m2,
        category: args.category,
        basis: "2026_published_category_fob_reference",
        fob_reference_usd_m2: bench.fob,
        landed_20gp_reference_usd_m2: bench.landed_20gp,
        fob_scenarios: bench.fob.map((rate) => {
          const mat = round(rate * m2, 2);
          const sum = round(mat + extras, 2);
          return { per_m2: rate, material: mat, sum_of_known_items: sum, known_per_ordered_m2: round(sum / m2, 2) };
        }),
        unpriced,
        source: `${STORE}/blogs/guide/sintered-stone-price-guide`,
        notice: "Planning figures only. Do not add ocean freight on top of the landed 20GP benchmark.",
        official_quote: false
      };
    }

    case "funtek_export_terms": {
      const f = args.format ? FORMATS[args.format] : null;
      return {
        standard_moq_m2: 300,
        whole_slabs_for_format_moq: f ? Math.ceil(300 / f.m2) : undefined,
        trial_and_mixed_batches: "Smaller trial orders and mixed batches are quoted by inquiry.",
        sample_policy: "Standard 100 × 200 mm slab samples are free; buyer pays international courier (may be requested as credit toward a confirmed bulk order).",
        lead_time: { in_stock: "Dispatched after order confirmation", non_stock_production_days: "15–30 days ex-factory (ocean transit separate)" },
        incoterms: { standard: ["EXW", "FOB", "CIF"], route_inquiry: ["DDP"] },
        payment_terms: "Standard 30% deposit, 70% balance before shipment (subject to written quotation/contract).",
        example_origin_ports: ["Nansha", "Shenzhen"],
        rfq_url: `${STORE}/pages/request-for-quote`,
        shipping_policy_url: `${STORE}/policies/shipping-policy`
      };
    }

    case "funtek_technical_overview": {
      if (args.series === "3mm_ultra_thin") {
        return {
          series: "Bare 3 mm ultra-thin panels (1000 × 3000 × 3 mm)",
          bare_net_weight_kg_per_slab: 25.5,
          water_absorption: "≤ 0.1%",
          backing: "Bare mineral slab or optional fiberglass mesh backing (mesh changes weight and assembly scope).",
          assembly_note: "A bare panel does not establish a system fire rating; verify backing, adhesive, and facade assembly per project.",
          collection_url: `${STORE}/collections/3mm-ultra-thin-sintered-stone`,
          facade_guide_url: `${STORE}/pages/3mm-sintered-stone-exterior-facade`,
          project_product_approval: false
        };
      }
      return {
        series: "Standard 6–20 mm sintered stone range reference",
        reference_only: true,
        project_product_approval: false,
        water_absorption: { value: "0.09%", basis: "Calacatta White 600 × 1200 × 12 mm specimen, ASTM C373" },
        flexural_strength: { value: "≥ 35 MPa", basis: "EN 14411 BIa threshold, ISO 10545-4" },
        breaking_strength_12mm: { value: "4,280 N average", basis: "Grey / Marble 12 mm coupons, 300 mm span, ASTM C648" },
        mohs_hardness: "6–7 by finish (Polished 6; Matte/Textured 7)",
        slip_resistance: "Range guide only: Polished for dry interiors; Matte R9–R10; Textured R10–R11. Obtain project-specific evidence for wet floors.",
        chemical_and_stain: "ISO 10545-13 (GA/UA, GLA/ULA, GHA/UHA) & ISO 10545-14 Class 5",
        frost_and_uv: "ISO 10545-12 frost pass reference; DIN 51094 light colour resistance",
        thermal: { linear_expansion_per_K: "≤ 7.0 × 10⁻⁶ (20–100 °C)", conductivity_W_mK: [1.2, 1.3], shock: "ISO 10545-9" },
        fire: "Range references ASTM E84 Class A and EN 13501-1 A1 / A1fl (not an individual SKU or system assembly approval).",
        tds_overview_url: `${STORE}/pages/sintered-stone-technical-data-sheet`
      };
    }

    case "funtek_build_rfq_handoff": {
      const lines = [
        `Inquiry Type: ${args.intent.toUpperCase()}`,
        args.product_name ? `Product / Design: ${args.product_name}` : null,
        args.format ? `Format: ${args.format} mm` : null,
        args.slabs ? `Quantity: ${args.slabs} slabs` : null,
        args.area_m2 ? `Project Area: ${args.area_m2} m²` : null,
        args.application ? `Application: ${args.application}` : null,
        args.term ? `Preferred Term: ${args.term}` : null,
        args.destination_port ? `Destination Port/City: ${args.destination_port}` : null,
        "Please provide itemized unit pricing, batch availability, export packing details, and dispatch lead time."
      ].filter(Boolean);
      return {
        draft_text: lines.join("\n"),
        submitted: false,
        rfq_url: `${STORE}/pages/request-for-quote`,
        instructions: "Copy this draft into the official Funtek RFQ form and enter your business contact details to submit manually."
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id"
  };
}

function jsonRpc(id, result, error) {
  const body = error ? { jsonrpc: "2.0", id: id ?? null, error } : { jsonrpc: "2.0", id: id ?? null, result };
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "Content-Type": "application/json", ...corsHeaders() }
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders() });

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return new Response(JSON.stringify({
        ok: true,
        server: SERVER_INFO,
        protocol: PROTOCOL_VERSION,
        mcp_endpoint: `${url.origin}/mcp`,
        storefront: STORE,
        tools: TOOLS.map((t) => t.name)
      }, null, 2), { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders() } });
    }

    if (request.method === "POST" && (url.pathname === "/mcp" || url.pathname === "/")) {
      let msg;
      try { msg = await request.json(); } catch { return jsonRpc(null, null, { code: -32700, message: "Parse error" }); }
      const { id, method, params } = msg || {};

      if (method === "initialize") {
        return jsonRpc(id, {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false } },
          serverInfo: SERVER_INFO
        });
      }
      if (method === "notifications/initialized") {
        return new Response(null, { status: 202, headers: corsHeaders() });
      }
      if (method === "tools/list") {
        return jsonRpc(id, { tools: TOOLS });
      }
      if (method === "tools/call") {
        try {
          const data = await handleTool(params?.name, params?.arguments || {});
          return jsonRpc(id, { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data });
        } catch (err) {
          return jsonRpc(id, { isError: true, content: [{ type: "text", text: String(err?.message || err) }] });
        }
      }
      return jsonRpc(id, null, { code: -32601, message: `Method not found: ${method}` });
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders() });
  }
};
