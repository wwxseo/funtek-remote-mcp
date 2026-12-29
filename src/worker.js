/**
 * Funtek Sintered Stone — Public Read-Only Remote MCP Server (v2.0.0)
 * Protocol: MCP Streamable HTTP (JSON-RPC 2.0, 2025-03-26)
 * Storefront: https://stonefuntek.com
 *
 * Mirrors Funtek's latest Dec 2026 WebMCP procurement suite (15 stateless tools)
 * for external AI agents (ChatGPT, Claude, Cursor, Windsurf, enterprise sourcing agents)
 * without requiring an open browser tab.
 */

const STORE = "https://stonefuntek.com";
const USER_AGENT = "FuntekRemoteMCP/2.0 (+https://stonefuntek.com)";
const SERVER_INFO = { name: "funtek-sintered-stone-mcp", version: "2.0.0" };
const PROTOCOL_VERSION = "2025-03-26";

const FORMATS = {
  "1000x3000x3":  { w: 1000, l: 3000, t: 3,  m2: 3.0,  kg: 25.5,  slabsPerFrame20gp: 80, frames20gp: 6, packing: "Project-specific wooden crates (bare 3mm)" },
  "1200x2800x6":  { w: 1200, l: 2800, t: 6,  m2: 3.36, kg: 45.0,  slabsPerFrame20gp: 44, frames20gp: 7, packing: "20GP / 40HQ steel A-frames" },
  "1600x3200x6":  { w: 1600, l: 3200, t: 6,  m2: 5.12, kg: 75.3,  slabsPerFrame20gp: 44, frames20gp: 6, packing: "Project-specific A-frames" },
  "800x2600x9":   { w: 800,  l: 2600, t: 9,  m2: 2.08, kg: 40.0,  slabsPerFrame20gp: 36, frames20gp: 7, packing: "20GP / 40HQ factory tables" },
  "900x2600x9":   { w: 900,  l: 2600, t: 9,  m2: 2.34, kg: 43.0,  slabsPerFrame20gp: 36, frames20gp: 7, packing: "20GP / 40HQ factory tables" },
  "1200x2400x9":  { w: 1200, l: 2400, t: 9,  m2: 2.88, kg: 55.0,  slabsPerFrame20gp: 32, frames20gp: 7, packing: "20GP / 40HQ factory tables" },
  "1200x2700x9":  { w: 1200, l: 2700, t: 9,  m2: 3.24, kg: 63.0,  slabsPerFrame20gp: 32, frames20gp: 7, packing: "20GP / 40HQ factory tables" },
  "1600x3200x9":  { w: 1600, l: 3200, t: 9,  m2: 5.12, kg: 95.0,  slabsPerFrame20gp: 30, frames20gp: 6, packing: "20GP / 40HQ factory tables" },
  "1200x2700x12": { w: 1200, l: 2700, t: 12, m2: 3.24, kg: 83.0,  slabsPerFrame20gp: 24, frames20gp: 7, packing: "20GP / 40HQ factory tables" },
  "1600x3200x12": { w: 1600, l: 3200, t: 12, m2: 5.12, kg: 134.0, slabsPerFrame20gp: 22, frames20gp: 6, packing: "20GP / 40HQ factory tables" },
  "1800x3200x12": { w: 1800, l: 3200, t: 12, m2: 5.76, kg: 150.0, slabsPerFrame20gp: 20, frames20gp: 6, packing: "Frame data; project container plan" },
  "1600x3200x15": { w: 1600, l: 3200, t: 15, m2: 5.12, kg: 168.0, slabsPerFrame20gp: 18, frames20gp: 6, packing: "20GP / 40HQ factory tables" },
  "1600x3200x20": { w: 1600, l: 3200, t: 20, m2: 5.12, kg: 250.9, slabsPerFrame20gp: 14, frames20gp: 6, packing: "Heavy-duty 20GP A-frames" }
};

const WASTE_PRESETS = { simple: 5, standard: 10, cutouts: 12, bookmatch: 15, facade: 20 };

const BENCHMARKS_2026 = {
  "6mm": { fob: [16, 26], landed_20gp: [24, 38] },
  "9mm": { fob: [19, 32], landed_20gp: [30, 48] },
  "12mm_standard": { fob: [22, 38], landed_20gp: [35, 58] },
  "12mm_full_body": { fob: [30, 48], landed_20gp: [45, 72] },
  "20mm": { fob: [38, 65], landed_20gp: [58, 98] }
};

const FALLBACK_COLLECTIONS = [
  { handle: "all-sintered-stone-slabs", title: "All Sintered Stone Slabs", count: 341, look: "all" },
  { handle: "marble-look-sintered-stone", title: "Marble Look Sintered Stone", count: 107, look: "marble" },
  { handle: "exotic-stone-look-sintered-stone", title: "Exotic Stone Look Sintered Stone", count: 84, look: "exotic" },
  { handle: "6mm-thin-sintered-stone", title: "6mm Thin Sintered Stone Slabs", count: 46, thickness_mm: 6 },
  { handle: "full-body-sintered-stone", title: "Full Body Sintered Stone Slabs", count: 34, look: "full-body" },
  { handle: "stone-look-sintered-stone", title: "Stone Look Sintered Stone", count: 33, look: "stone" },
  { handle: "wood-look-sintered-stone", title: "Wood Look Sintered Stone Slabs", count: 31, look: "wood" },
  { handle: "thermoformable-sintered-stone", title: "Thermoformable Sintered Stone", count: 29, look: "thermoformable" },
  { handle: "solid-color-sintered-stone", title: "Solid Color Sintered Stone & Porcelain Slabs", count: 27, look: "solid" },
  { handle: "travertine-look-sintered-stone", title: "Travertine Look Sintered Stone", count: 27, look: "travertine" },
  { handle: "bookmatched-sintered-stone-slabs", title: "Bookmatched Sintered Stone Slabs", count: 24, look: "bookmatched" },
  { handle: "calacatta-porcelain-slabs", title: "Calacatta Porcelain & Sintered Stone Slabs", count: 23, look: "calacatta" },
  { handle: "20mm-sintered-stone", title: "20mm Sintered Stone Slabs", count: 19, thickness_mm: 20 },
  { handle: "3mm-ultra-thin-sintered-stone", title: "3mm Ultra-Thin Sintered Stone Slabs", count: 19, thickness_mm: 3 },
  { handle: "morandi-inspired-sintered-stone-slabs", title: "Morandi Inspired Sintered Stone Slabs", count: 15, look: "morandi" },
  { handle: "cement-look-sintered-stone", title: "Cement Look Sintered Stone", count: 14, look: "cement" },
  { handle: "taji-sintered-stone", title: "Taj Mahal Look Sintered Stone Slabs (Taji Series)", count: 13, look: "taj-mahal" },
  { handle: "translucent-sintered-stone", title: "Translucent Sintered Stone Slabs", count: 10, look: "translucent" },
  { handle: "sintered-stone-shower-trays", title: "Sintered Stone Shower Trays", count: 7, kind: "tray" },
  { handle: "sintered-stone-washbasins", title: "Sintered Stone Washbasins", count: 7, kind: "basin" }
];

const GUIDES_INDEX = [
  { title: "Sintered Stone Price Guide (2026 FOB & Landed)", url: `${STORE}/blogs/guide/sintered-stone-price-guide`, tags: ["price", "cost", "fob", "budget", "20gp"] },
  { title: "Sintered Stone Countertop Thickness Guide (6mm–20mm)", url: `${STORE}/blogs/guide/sintered-stone-countertop-thickness`, tags: ["thickness", "countertop", "12mm", "20mm", "kitchen"] },
  { title: "Sintered Stone Installation Complete Guide", url: `${STORE}/blogs/knowledge/sintered-stone-installation-complete-guide`, tags: ["install", "installation", "wall", "floor", "adhesive"] },
  { title: "Sintered Stone Exterior Facade Installation", url: `${STORE}/blogs/knowledge/sintered-stone-facade-installation`, tags: ["facade", "exterior", "cladding", "ventilated", "outdoor"] },
  { title: "3mm Sintered Stone Exterior Facade Reference", url: `${STORE}/pages/3mm-sintered-stone-exterior-facade`, tags: ["3mm", "ultra-thin", "facade", "renovation"] },
  { title: "6mm, 9mm, 12mm, 15mm, 20mm to Inches Conversion", url: `${STORE}/blogs/knowledge/6mm-9mm-12mm-15mm-20mm-to-inches`, tags: ["mm", "inches", "thickness", "conversion"] },
  { title: "Best Dekton Alternatives (Sintered Stone Comparison)", url: `${STORE}/blogs/comparisons/best-dekton-alternatives`, tags: ["dekton", "comparison", "alternative", "neolith"] },
  { title: "What Is Sintered Stone?", url: `${STORE}/blogs/guide/blogs-what-is-sintered-stone`, tags: ["what is", "sintered stone", "manufacturing", "pros", "cons"] },
  { title: "Sintered Stone Technical Data Sheet (TDS)", url: `${STORE}/pages/sintered-stone-technical-data-sheet`, tags: ["tds", "technical", "astm", "iso", "fire", "slip", "water"] },
  { title: "Sintered Stone Case Studies", url: `${STORE}/pages/sintered-stone-case-studies`, tags: ["case", "project", "hotel", "commercial", "portfolio"] }
];

const TOOLS = [
  {
    name: "funtek_find_slabs",
    description: "Search and filter Funtek's live sintered stone catalog (340+ slabs, washbasins, shower trays) by keyword, thickness, look, collection, or product kind.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "English design name, pattern, or dimensional keyword (e.g. 'calacatta', 'taj mahal', 'travertine', '20mm')" },
        kind: { type: "string", enum: ["slab", "basin", "tray"] },
        thickness_mm: { type: "integer", minimum: 3, maximum: 20 },
        look: { type: "string", description: "Surface look (marble, travertine, wood, cement, solid, exotic, bookmatched, translucent, thermoformable)" },
        collection: { type: "string", description: "Collection handle on stonefuntek.com" },
        limit: { type: "integer", minimum: 1, maximum: 15, default: 6 }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: true }
  },
  {
    name: "funtek_slab_specs",
    description: "Get detailed format, thickness, weight, finish, and application specifications for a Funtek product handle or slab format.",
    inputSchema: {
      type: "object",
      properties: {
        product: { type: "string", description: "Product handle on stonefuntek.com (e.g. 'mocha-brown-sintered-stone-slab')" },
        format: { type: "string", enum: Object.keys(FORMATS), description: "Optional standard format WxLxT in mm" },
        application: { type: "string", description: "Target application (countertop, wall, floor, facade, furniture, vanity)" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: true }
  },
  {
    name: "funtek_compare_slabs",
    description: "Compare 2 to 5 Funtek sintered stone formats or designs side by side on dimensions, slab area (m²), net weight (kg), 300 m² MOQ slab count, and 2026 FOB benchmark.",
    inputSchema: {
      type: "object",
      required: ["designs"],
      properties: {
        designs: {
          type: "array",
          minItems: 2,
          maxItems: 5,
          items: {
            type: "object",
            properties: {
              label: { type: "string" },
              format: { type: "string", enum: Object.keys(FORMATS) },
              category: { type: "string", enum: Object.keys(BENCHMARKS_2026) }
            },
            required: ["format"]
          }
        }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_related_designs",
    description: "Recommend related Funtek sintered stone collections and alternative looks for a given product keyword, surface look, or application.",
    inputSchema: {
      type: "object",
      properties: {
        product: { type: "string", description: "Reference design or keyword (e.g. 'calacatta', 'taj mahal', 'red marble', 'travertine')" },
        application: { type: "string", description: "Target application (countertop, wall, facade, bathroom, furniture)" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_lookup_guides",
    description: "Search Funtek's published technical guides, installation manuals, thickness conversions, price benchmarks, and comparison articles on stonefuntek.com.",
    inputSchema: {
      type: "object",
      required: ["query"],
      properties: {
        query: { type: "string", description: "Topic keyword (e.g. 'facade', 'price', 'thickness', 'dekton', 'installation', 'tds')" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_project_resources",
    description: "Return curated Funtek B2B project specification resources, regional market pages, calculators, case studies, and downloadable documentation links.",
    inputSchema: {
      type: "object",
      properties: {
        topic: { type: "string", description: "Optional topic filter (e.g. 'countertops', 'facade', 'hotel', 'tds', 'calculator', 'samples')" },
        market: { type: "string", description: "Optional destination market (e.g. 'USA', 'Singapore', 'Europe', 'Middle East', 'India')" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_export_and_samples",
    description: "Return Funtek's official B2B MOQ, whole-slab MOQ by format, free 100×200mm sample policy, 15–30 day production lead times, Incoterms (EXW/FOB/CIF/DDP), and export ports.",
    inputSchema: {
      type: "object",
      properties: {
        format: { type: "string", enum: Object.keys(FORMATS) }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_estimate_slabs",
    description: "Calculate exact whole slabs, waste allowance, ordered area (m²), net weight (kg), and 300 m² MOQ comparison for all 13 Funtek slab formats.",
    inputSchema: {
      type: "object",
      required: ["format"],
      properties: {
        format: { type: "string", enum: Object.keys(FORMATS) },
        area_m2: { type: "number", exclusiveMinimum: 0 },
        area_ft2: { type: "number", exclusiveMinimum: 0 },
        slabs: { type: "integer", minimum: 1 },
        layout: { type: "string", enum: Object.keys(WASTE_PRESETS) },
        waste_percent: { type: "number", minimum: 0, maximum: 100 }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_shipping_plan",
    description: "Estimate 20GP container count, A-frame packing, net/gross payload weight (kg), and utilization for a given slab format and quantity.",
    inputSchema: {
      type: "object",
      required: ["format", "slabs"],
      properties: {
        format: { type: "string", enum: Object.keys(FORMATS) },
        slabs: { type: "integer", minimum: 1 },
        term: { type: "string", enum: ["EXW", "FOB", "CIF", "DDP"], default: "FOB" },
        destination: { type: "string", description: "Destination port or city" },
        payload_limit_kg: { type: "number", minimum: 15000, maximum: 28000, default: 26500, description: "Max 20GP road/port payload limit in kg (default 26,500 kg)" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_budget",
    description: "Calculate B2B sintered stone planning budget using buyer-supplied unit price or Funtek's published 2026 FOB / 20GP landed category benchmarks. Planning figures only, not an official quote.",
    inputSchema: {
      type: "object",
      required: ["ordered_m2"],
      properties: {
        ordered_m2: { type: "number", exclusiveMinimum: 0 },
        category: { type: "string", enum: Object.keys(BENCHMARKS_2026) },
        unit_price: { type: "number", exclusiveMinimum: 0 },
        currency: { type: "string", default: "USD" },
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
    name: "funtek_finished_goods",
    description: "Estimate weight, area, and construction specifications for Funtek sintered stone washbasins (thermoformed/mitered) or custom rectangular shower trays.",
    inputSchema: {
      type: "object",
      required: ["kind"],
      properties: {
        kind: { type: "string", enum: ["basin", "tray"] },
        width_mm: { type: "integer", minimum: 300, maximum: 3000, description: "Required for custom shower trays (default 800mm for standard basin)" },
        length_mm: { type: "integer", minimum: 300, maximum: 3000, description: "Required for custom shower trays (default 550mm for standard basin)" },
        count: { type: "integer", minimum: 1, maximum: 10000, default: 1 }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_lifecycle_cost",
    description: "Compare equal-scope total lifecycle and annualized costs across 2 to 5 surface materials using buyer-supplied initial cost, yearly maintenance, and replacement cycles.",
    inputSchema: {
      type: "object",
      required: ["currency", "years", "alternatives"],
      properties: {
        currency: { type: "string", default: "USD" },
        years: { type: "integer", minimum: 1, maximum: 100 },
        alternatives: {
          type: "array",
          minItems: 2,
          maxItems: 5,
          items: {
            type: "object",
            required: ["material", "initial", "yearly"],
            properties: {
              material: { type: "string" },
              initial: { type: "number", minimum: 0 },
              yearly: { type: "number", minimum: 0 },
              replacements: { type: "integer", minimum: 0, default: 0 },
              unit_replacement_cost: { type: "number", minimum: 0, default: 0 }
            }
          }
        }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_technical_data",
    description: "Return Funtek's published physical & mechanical reference properties (water absorption, flexural/breaking strength, Mohs hardness, slip, chemical/stain/frost/UV/thermal/fire) for bare 3mm panels or standard 6–20mm slabs.",
    inputSchema: {
      type: "object",
      properties: {
        series: { type: "string", enum: ["3mm_ultra_thin", "standard_6_to_20mm"], default: "standard_6_to_20mm" }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_draft_quote",
    description: "Prepare a copy-ready B2B project quote, bulk, stock, freight, or custom fabrication enquiry brief with Funtek's official RFQ URL for manual buyer submission.",
    inputSchema: {
      type: "object",
      properties: {
        intent: { type: "string", enum: ["quote", "stock", "freight", "project", "bulk", "custom", "consultation", "factory_visit"], default: "quote" },
        product_name: { type: "string" },
        format: { type: "string", enum: Object.keys(FORMATS) },
        slabs: { type: "integer", minimum: 1 },
        area_m2: { type: "number", exclusiveMinimum: 0 },
        application: { type: "string" },
        term: { type: "string", enum: ["EXW", "FOB", "CIF", "DDP"] },
        destination: { type: "string", description: "Destination port or city (no personal street address)" },
        buyer_type: { type: "string", enum: ["Importer / Distributor", "Stone Fabricator", "Contractor / Developer", "Furniture / Cabinet Manufacturer", "Architect / Designer", "Other"] }
      }
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "funtek_draft_sample",
    description: "Prepare a copy-ready B2B physical sample kit request (standard 100×200mm slab samples free; buyer covers courier) with Funtek's official RFQ URL for manual submission.",
    inputSchema: {
      type: "object",
      properties: {
        product_name: { type: "string" },
        format: { type: "string", enum: Object.keys(FORMATS) },
        application: { type: "string" },
        backing: { type: "string", enum: ["bare", "mesh"], default: "bare" },
        destination: { type: "string", description: "Destination city or country" },
        buyer_type: { type: "string", enum: ["Importer / Distributor", "Stone Fabricator", "Contractor / Developer", "Furniture / Cabinet Manufacturer", "Architect / Designer", "Other"] }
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

function stripHtml(html) {
  return String(html || "")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const memCache = new Map();

async function fetchStoreJson(path) {
  const now = Date.now();
  const cached = memCache.get(path);
  if (cached && now - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }
  const resp = await fetch(STORE + path, {
    headers: { Accept: "application/json", "User-Agent": USER_AGENT },
    cf: { cacheTtl: 3600, cacheEverything: true }
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = await resp.json();
  memCache.set(path, { ts: now, data });
  return data;
}

async function fetchCollectionsSafe() {
  try {
    const data = await fetchStoreJson("/collections.json?limit=50");
    if (!data.collections?.length) throw new Error("Empty");
    return {
      source: "live",
      collections: data.collections.map((c) => ({
        handle: c.handle,
        title: c.title,
        count: c.products_count ?? 0,
        url: `${STORE}/collections/${c.handle}`,
        description: stripHtml(c.description).slice(0, 220)
      }))
    };
  } catch {
    return {
      source: "fallback",
      collections: FALLBACK_COLLECTIONS.map((c) => ({
        ...c,
        url: `${STORE}/collections/${c.handle}`
      }))
    };
  }
}

async function handleTool(name, args = {}) {
  switch (name) {
    case "funtek_find_slabs": {
      const limit = Math.min(Math.max(Number(args.limit) || 6, 1), 15);
      const tokens = [args.query, args.look, args.thickness_mm ? `${args.thickness_mm}mm` : "", args.kind === "tray" ? "shower tray" : args.kind === "basin" ? "washbasin" : ""]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      let products = [];
      let liveError = null;
      try {
        const path = args.collection
          ? `/collections/${encodeURIComponent(args.collection)}/products.json?limit=250`
          : "/products.json?limit=250";
        const json = await fetchStoreJson(path);
        const matches = (json.products || []).filter((p) => {
          if (!tokens.length) return true;
          const hay = [p.title, p.handle, p.product_type, ...(p.tags || []), ...(p.variants || []).map((v) => v.title)].join(" ").toLowerCase();
          return tokens.every((t) => hay.includes(t));
        });
        products = matches.slice(0, limit).map((p) => ({
          product: p.handle,
          name: p.title,
          url: `${STORE}/products/${p.handle}`,
          variants: (p.variants || []).slice(0, 8).map((v) => ({ variant_id: String(v.id), title: v.title, web_orderable: Boolean(v.available) }))
        }));
      } catch (e) {
        liveError = String(e.message || e);
      }

      const { source, collections } = await fetchCollectionsSafe();
      const matchedCollections = collections
        .filter((c) => !tokens.length || tokens.some((t) => `${c.title} ${c.handle} ${c.description || ""}`.toLowerCase().includes(t)))
        .slice(0, limit);

      return {
        brand: "Funtek Sintered Stone",
        storefront: STORE,
        query: args.query || null,
        products_found: products.length,
        items: products,
        matching_collections: matchedCollections,
        collections_source: source,
        live_search_url: args.query ? `${STORE}/search?q=${encodeURIComponent(args.query)}` : `${STORE}/collections/all-sintered-stone-slabs`,
        note: liveError ? `Live product feed temporarily throttled (${liveError}); showing matched collections and direct catalog links.` : undefined
      };
    }

    case "funtek_slab_specs": {
      const f = args.format ? FORMATS[args.format] : null;
      let liveProduct = null;
      if (args.product) {
        try {
          const p = await fetchStoreJson(`/products/${encodeURIComponent(args.product)}.js`);
          if (p && p.handle) {
            liveProduct = {
              handle: p.handle,
              title: p.title,
              url: `${STORE}/products/${p.handle}`,
              type: p.type,
              tags: p.tags,
              variants: (p.variants || []).slice(0, 12).map((v) => ({ variant_id: String(v.id), title: v.title, available: v.available }))
            };
          }
        } catch {}
      }
      return {
        brand: "Funtek Sintered Stone",
        product: liveProduct || (args.product ? { handle: args.product, url: `${STORE}/products/${args.product}` } : null),
        format_spec: f ? {
          format_mm: `${f.w} × ${f.l} × ${f.t}`,
          thickness_inches: round(f.t / 25.4, 2),
          slab_area_m2: f.m2,
          approx_net_kg_per_slab: f.kg,
          approx_kg_per_m2: round(f.kg / f.m2, 1),
          whole_slabs_for_300m2_moq: Math.ceil(300 / f.m2),
          packing_reference: f.packing
        } : undefined,
        supported_formats: f ? undefined : Object.keys(FORMATS),
        tds_url: `${STORE}/pages/sintered-stone-technical-data-sheet`
      };
    }

    case "funtek_compare_slabs": {
      const rows = (args.designs || []).map((d) => {
        const f = FORMATS[d.format];
        if (!f) throw new Error(`Unsupported format: ${d.format}`);
        const cat = d.category || (f.t === 20 ? "20mm" : f.t === 12 ? "12mm_standard" : f.t === 9 ? "9mm" : f.t === 6 ? "6mm" : null);
        const bench = cat ? BENCHMARKS_2026[cat] : null;
        return {
          label: d.label || d.format,
          format_mm: `${f.w} × ${f.l} × ${f.t}`,
          slab_m2: f.m2,
          slab_kg: f.kg,
          kg_per_m2: round(f.kg / f.m2, 1),
          moq_300m2_slabs: Math.ceil(300 / f.m2),
          max_slabs_20gp_est: f.slabsPerFrame20gp * f.frames20gp,
          fob_usd_m2_ref: bench ? bench.fob : "Project quote"
        };
      });
      return { comparison: rows, source: `${STORE}/blogs/guide/sintered-stone-price-guide` };
    }

    case "funtek_related_designs": {
      const q = `${args.product || ""} ${args.application || ""}`.toLowerCase();
      const picks = FALLBACK_COLLECTIONS.filter((c) => {
        if (q.includes("countertop") || q.includes("kitchen")) return ["20mm-sintered-stone", "full-body-sintered-stone", "marble-look-sintered-stone", "taji-sintered-stone"].includes(c.handle);
        if (q.includes("facade") || q.includes("exterior")) return ["stone-look-sintered-stone", "cement-look-sintered-stone", "travertine-look-sintered-stone", "6mm-thin-sintered-stone"].includes(c.handle);
        if (q.includes("bathroom") || q.includes("shower") || q.includes("vanity")) return ["sintered-stone-shower-trays", "sintered-stone-washbasins", "bookmatched-sintered-stone-slabs", "marble-look-sintered-stone"].includes(c.handle);
        return q.split(/\s+/).some((t) => t.length > 2 && `${c.title} ${c.handle} ${c.look || ""}`.toLowerCase().includes(t));
      });
      const finalPicks = (picks.length ? picks : FALLBACK_COLLECTIONS.slice(1, 6)).map((c) => ({
        title: c.title,
        products_count: c.count,
        url: `${STORE}/collections/${c.handle}`
      }));
      return { reference: args.product || args.application || "general", recommended_collections: finalPicks };
    }

    case "funtek_lookup_guides": {
      const tokens = String(args.query || "").toLowerCase().split(/\s+/).filter(Boolean);
      const matched = GUIDES_INDEX.filter((g) => tokens.some((t) => g.title.toLowerCase().includes(t) || g.tags.some((tag) => tag.includes(t))));
      return {
        query: args.query,
        guides: matched.length ? matched : GUIDES_INDEX.slice(0, 5),
        all_blogs_url: `${STORE}/blogs/guide`
      };
    }

    case "funtek_project_resources": {
      return {
        brand: "Funtek Sintered Stone",
        market: args.market || "Global",
        resources: {
          catalog: `${STORE}/collections/all-sintered-stone-slabs`,
          area_calculator: `${STORE}/pages/sintered-stone-area-calculator`,
          technical_data_sheet: `${STORE}/pages/sintered-stone-technical-data-sheet`,
          case_studies: `${STORE}/pages/sintered-stone-case-studies`,
          price_guide: `${STORE}/blogs/guide/sintered-stone-price-guide`,
          shipping_policy: `${STORE}/policies/shipping-policy`,
          request_for_quote: `${STORE}/pages/request-for-quote`,
          contact: `${STORE}/pages/contact`
        }
      };
    }

    case "funtek_export_and_samples": {
      const f = args.format ? FORMATS[args.format] : null;
      return {
        standard_moq_m2: 300,
        whole_slabs_for_format_moq: f ? Math.ceil(300 / f.m2) : undefined,
        trial_and_mixed_batches: "Smaller trial orders and mixed container batches are quoted by inquiry.",
        sample_policy: "Standard 100 × 200 mm slab samples are free; buyer covers international courier.",
        lead_time: { in_stock: "Dispatched after order confirmation", non_stock_production_days: "15–30 days ex-factory (ocean transit separate)" },
        incoterms: { standard: ["EXW", "FOB", "CIF"], route_inquiry: ["DDP"] },
        payment_terms: "Standard 30% deposit, 70% balance before shipment (subject to written quotation/contract).",
        origin_ports: ["Nansha", "Shenzhen"],
        rfq_url: `${STORE}/pages/request-for-quote`,
        shipping_policy_url: `${STORE}/policies/shipping-policy`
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
        whole_slabs_for_standard_moq: Math.ceil(300 / f.m2),
        below_standard_moq: orderedM2 < 300,
        packing_reference: f.packing,
        calculator_url: `${STORE}/pages/sintered-stone-area-calculator`
      };
    }

    case "funtek_shipping_plan": {
      const f = FORMATS[args.format];
      if (!f) throw new Error("Unsupported format.");
      const slabs = args.slabs;
      const payloadLimit = Number(args.payload_limit_kg) || 26500;
      const netKg = round(slabs * f.kg, 1);
      const estFrames = Math.ceil(slabs / f.slabsPerFrame20gp);
      const tarePerFrameKg = 140;
      const grossKg = round(netKg + estFrames * tarePerFrameKg, 1);
      const maxSlabsByFrames = f.slabsPerFrame20gp * f.frames20gp;
      const maxSlabsByWeight = Math.floor((payloadLimit - f.frames20gp * tarePerFrameKg) / f.kg);
      const maxSlabsPer20gp = Math.max(1, Math.min(maxSlabsByFrames, maxSlabsByWeight));
      const containers20gp = Math.ceil(slabs / maxSlabsPer20gp);
      return {
        format_mm: `${f.w} × ${f.l} × ${f.t}`,
        slabs,
        ordered_m2: round(slabs * f.m2, 2),
        term: args.term || "FOB",
        destination: args.destination || "Confirm port on RFQ",
        estimated_a_frames: estFrames,
        net_weight_kg: netKg,
        estimated_gross_weight_kg: grossKg,
        payload_limit_kg: payloadLimit,
        max_slabs_per_20gp: maxSlabsPer20gp,
        estimated_20gp_containers: containers20gp,
        utilization_percent: round((slabs / (containers20gp * maxSlabsPer20gp)) * 100, 1),
        packing_note: f.packing,
        rfq_url: `${STORE}/pages/request-for-quote`
      };
    }

    case "funtek_budget": {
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

    case "funtek_finished_goods": {
      const isBasin = args.kind === "basin";
      const count = Number(args.count) || 1;
      const w = isBasin ? (args.width_mm || 800) : args.width_mm;
      const l = isBasin ? (args.length_mm || 550) : args.length_mm;
      if (!isBasin && (!w || !l)) throw new Error("For custom shower trays, supply both width_mm and length_mm.");
      const areaEach = round((w * l) / 1e6, 4);
      const unitKg = round(areaEach * (isBasin ? 15 / 0.44 : 52), 1);
      return {
        kind: args.kind,
        count,
        size_mm: [w, l],
        area_each_m2: areaEach,
        estimated_unit_kg: unitKg,
        estimated_net_kg: round(unitKg * count, 1),
        construction: isBasin
          ? "Thermoformed seamless or mitered 12mm sintered stone basin (scaled from published 800 × 550 mm, 15 kg reference)."
          : { slab_mm: 12, overall_tray_mm: [27, 30], rim_mm: 50, drain_opening_mm: 100, pipe_options_mm: [40, 50, 75] },
        collection_url: isBasin ? `${STORE}/collections/sintered-stone-washbasins` : `${STORE}/collections/sintered-stone-shower-trays`,
        rfq_url: `${STORE}/pages/request-for-quote`
      };
    }

    case "funtek_lifecycle_cost": {
      const years = Number(args.years);
      const scenarios = (args.alternatives || []).map((a) => {
        const repTotal = (a.replacements || 0) * (a.unit_replacement_cost || 0);
        const total = a.initial + years * a.yearly + repTotal;
        return {
          material: a.material,
          estimated_total: round(total, 2),
          annualized: round(total / years, 2)
        };
      });
      return {
        currency: (args.currency || "USD").toUpperCase(),
        years,
        scenarios,
        basis: "Undiscounted supplied costs for equal areas. No assumed lifetime, inflation, or resale value."
      };
    }

    case "funtek_technical_data": {
      if (args.series === "3mm_ultra_thin") {
        return {
          series: "Bare 3 mm ultra-thin panels (1000 × 3000 × 3 mm)",
          bare_net_weight_kg_per_slab: 25.5,
          water_absorption: "≤ 0.1%",
          backing: "Bare mineral slab or optional fiberglass mesh backing.",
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
        slip_resistance: "Polished for dry interiors; Matte R9–R10; Textured R10–R11.",
        chemical_and_stain: "ISO 10545-13 & ISO 10545-14 Class 5",
        frost_and_uv: "ISO 10545-12 frost pass reference; DIN 51094 UV resistance",
        thermal: { linear_expansion_per_K: "≤ 7.0 × 10⁻⁶ (20–100 °C)", conductivity_W_mK: [1.2, 1.3], shock: "ISO 10545-9" },
        fire: "ASTM E84 Class A and EN 13501-1 A1 / A1fl range references",
        tds_overview_url: `${STORE}/pages/sintered-stone-technical-data-sheet`
      };
    }

    case "funtek_draft_quote": {
      const lines = [
        `Inquiry Type: ${(args.intent || "quote").toUpperCase()}`,
        args.buyer_type ? `Buyer Type: ${args.buyer_type}` : null,
        args.product_name ? `Product / Design: ${args.product_name}` : null,
        args.format ? `Format: ${args.format} mm` : null,
        args.slabs ? `Quantity: ${args.slabs} slabs` : null,
        args.area_m2 ? `Project Area: ${args.area_m2} m²` : null,
        args.application ? `Application: ${args.application}` : null,
        args.term ? `Preferred Incoterm: ${args.term}` : null,
        args.destination ? `Destination Port/City: ${args.destination}` : null,
        "Please itemise unit price, available batch quantity, MOQ, export packing, and factory dispatch date."
      ].filter(Boolean);
      return {
        draft_text: lines.join("\n"),
        submitted: false,
        rfq_url: `${STORE}/pages/request-for-quote`,
        instructions: "Copy this draft into Funtek's official RFQ form and enter your business contact details to submit manually."
      };
    }

    case "funtek_draft_sample": {
      const lines = [
        "Inquiry Type: SAMPLE REQUEST (Standard 100×200 mm free slab samples; buyer covers courier)",
        args.buyer_type ? `Buyer Type: ${args.buyer_type}` : null,
        args.product_name ? `Product / Design: ${args.product_name}` : null,
        args.format ? `Target Format: ${args.format} mm` : null,
        args.backing ? `Backing: ${args.backing}` : null,
        args.application ? `Application: ${args.application}` : null,
        args.destination ? `Destination City/Country: ${args.destination}` : null,
        "Please advise on sample finish availability, international courier charge, and dispatch date."
      ].filter(Boolean);
      return {
        draft_text: lines.join("\n"),
        submitted: false,
        rfq_url: `${STORE}/pages/request-for-quote`,
        instructions: "Copy this draft into Funtek's official RFQ form to request physical samples."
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

    if (request.method === "GET" && url.pathname === "/.well-known/ai-catalog.json") {
      return new Response(JSON.stringify({
        specVersion: "1.0",
        host: {
          displayName: "Funtek Sintered Stone",
          identifier: `did:web:${url.host}`
        },
        entries: [
          {
            identifier: "urn:air:stonefuntek.com:funtek-sintered-stone:mcp",
            type: "application/mcp-server-card+json",
            url: `${url.origin}/.well-known/mcp/server-card.json`
          }
        ]
      }, null, 2), { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders() } });
    }

    if (request.method === "GET" && url.pathname === "/.well-known/mcp/server-card.json") {
      return new Response(JSON.stringify({
        name: "com.stonefuntek/funtek-sintered-stone-mcp",
        version: SERVER_INFO.version,
        title: "Funtek Sintered Stone MCP",
        description: "Official public read-only Remote MCP Server for Funtek Sintered Stone (stonefuntek.com) — 15 B2B sintered stone procurement tools including catalog search, slab & MOQ calculator, 20GP shipping plan, FOB budget estimator, technical specs, lifecycle cost, and RFQ/sample handoff.",
        websiteUrl: STORE,
        homepage: STORE,
        repository: {
          url: "https://github.com/wwxseo/funtek-remote-mcp",
          source: "github"
        },
        remotes: [
          {
            type: "streamable-http",
            url: `${url.origin}/mcp`
          }
        ],
        serverInfo: SERVER_INFO,
        protocolVersion: PROTOCOL_VERSION,
        transport: {
          type: "streamable-http",
          endpoint: `${url.origin}/mcp`
        },
        authentication: { required: false },
        capabilities: { tools: { listChanged: false } },
        tools: TOOLS
      }, null, 2), { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders() } });
    }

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

    if (request.method === "GET" && url.pathname === "/mcp") {
      return new Response("Method Not Allowed: stateless POST-only MCP endpoint", {
        status: 405,
        headers: { Allow: "POST, OPTIONS", ...corsHeaders() }
      });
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
