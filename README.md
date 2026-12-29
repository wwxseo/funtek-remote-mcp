# Funtek Sintered Stone — Remote MCP Server (v2.0)

Official public read-only **Model Context Protocol (MCP)** server for **[Funtek Sintered Stone](https://stonefuntek.com)** — a factory-direct manufacturer and global B2B exporter of large-format **sintered stone slabs** (3mm–20mm, up to 1600×3200mm), **full-body countertops**, **bookmatched feature walls**, **custom sintered stone shower trays**, and **thermoformed seamless washbasins**.

Built as a zero-dependency **Cloudflare Worker** exposing **15 read-only B2B sintered stone procurement tools** (aligned with Funtek's latest Dec 2026 WebMCP suite) over standard **MCP Streamable HTTP** (`POST /mcp`, JSON-RPC 2.0, `2025-03-26`).

## About Funtek Sintered Stone

- **Official Website:** [https://stonefuntek.com](https://stonefuntek.com)
- **Product Catalog (340+ Designs):** [All Sintered Stone Slabs](https://stonefuntek.com/collections/all-sintered-stone-slabs) · [Marble Look](https://stonefuntek.com/collections/marble-look-sintered-stone) · [20mm Slabs](https://stonefuntek.com/collections/20mm-sintered-stone) · [6mm Thin](https://stonefuntek.com/collections/6mm-thin-sintered-stone) · [3mm Ultra-Thin](https://stonefuntek.com/collections/3mm-ultra-thin-sintered-stone) · [Full Body](https://stonefuntek.com/collections/full-body-sintered-stone) · [Shower Trays](https://stonefuntek.com/collections/sintered-stone-shower-trays) · [Washbasins](https://stonefuntek.com/collections/sintered-stone-washbasins)
- **Factory-Direct Supply:** Zhaoqing, Guangdong, China — serving stone distributors, countertop fabricators, furniture OEMs, architects, and commercial hospitality projects worldwide.
- **Quotes & Free Sample Kits:** [https://stonefuntek.com/pages/request-for-quote](https://stonefuntek.com/pages/request-for-quote) · [https://stonefuntek.com/pages/contact](https://stonefuntek.com/pages/contact)

## Tools Exposed (15 Read-Only B2B Procurement Tools)

| Tool | Description |
| :--- | :--- |
| `funtek_find_slabs` | Search & filter Funtek's 340+ sintered stone slabs, shower trays, and washbasins by keyword, thickness, look, or collection. |
| `funtek_slab_specs` | Retrieve format, thickness (mm & inches), net weight/m², MOQ slab count, and live variant details. |
| `funtek_compare_slabs` | Side-by-side comparison of 2–5 slab formats/designs on area, weight, 20GP capacity, MOQ, and 2026 FOB benchmarks. |
| `funtek_related_designs` | Suggest related sintered stone collections and surface looks by reference design or application. |
| `funtek_lookup_guides` | Search Funtek's published technical guides, installation manuals, facade specs, and comparison articles. |
| `funtek_project_resources` | Curated project specification links: calculators, TDS, case studies, price guide, shipping policy, and RFQ. |
| `funtek_export_and_samples` | Official B2B MOQ (300 m²), free 100×200mm sample policy, 15–30 day lead times, Incoterms (EXW/FOB/CIF/DDP), and origin ports. |
| `funtek_estimate_slabs` | Exact whole-slab count, waste allowance, ordered m², net weight (kg), and MOQ check across all 13 slab formats. |
| `funtek_shipping_plan` | Estimate 20GP container count, A-frame packing, net/gross payload weight (kg), and container utilization. |
| `funtek_budget` | Planning budget estimator using buyer unit price or 2026 FOB / 20GP landed category reference ranges. |
| `funtek_finished_goods` | Estimate weight, area, and specs for sintered stone washbasins and custom rectangular shower trays. |
| `funtek_lifecycle_cost` | Equal-scope total & annualized lifecycle cost comparison across 2–5 surface materials. |
| `funtek_technical_data` | Published physical & mechanical reference properties (ASTM/ISO/EN) for bare 3mm and standard 6–20mm slabs. |
| `funtek_draft_quote` | Copy-ready B2B project/bulk/freight RFQ brief + direct handoff URL to `https://stonefuntek.com/pages/request-for-quote`. |
| `funtek_draft_sample` | Copy-ready B2B physical sample kit request + direct handoff URL. |

## Quick Start & Deployment

```bash
npm test
npx wrangler login
npx wrangler deploy
```

### Live Public MCP Endpoint (Streamable HTTP)

- **Endpoint:** `https://funtek-remote-mcp.lindacui0913.workers.dev/mcp`
- **Health Check:** `https://funtek-remote-mcp.lindacui0913.workers.dev/health`
- **AI Catalog:** `https://funtek-remote-mcp.lindacui0913.workers.dev/.well-known/ai-catalog.json`

### MCP Client Configuration (Streamable HTTP)

```json
{
  "mcpServers": {
    "funtek-sintered-stone": {
      "url": "https://funtek-remote-mcp.lindacui0913.workers.dev/mcp"
    }
  }
}
```

## License

MIT — © [Funtek Sintered Stone](https://stonefuntek.com)
