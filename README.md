# Funtek Sintered Stone — Remote MCP Server

Official public read-only **Model Context Protocol (MCP)** server for **[Funtek Sintered Stone](https://stonefuntek.com)** — a factory-direct manufacturer and global B2B exporter of large-format **sintered stone slabs** (3mm–20mm, up to 1600×3200mm), **full-body countertops**, **bookmatched feature walls**, **custom sintered stone shower trays**, and **thermoformed seamless washbasins**.

Built as a zero-dependency **Cloudflare Worker** exposing 6 read-only B2B sintered stone procurement tools over standard **MCP Streamable HTTP** (`POST /mcp`, JSON-RPC 2.0, `2025-03-26`).

## About Funtek Sintered Stone

- **Official Website:** [https://stonefuntek.com](https://stonefuntek.com)
- **Product Catalog (340+ Designs):** [All Sintered Stone Slabs](https://stonefuntek.com/collections/all-sintered-stone-slabs) · [Marble Look](https://stonefuntek.com/collections/marble-look-sintered-stone) · [20mm Slabs](https://stonefuntek.com/collections/20mm-sintered-stone) · [6mm Thin](https://stonefuntek.com/collections/6mm-thin-sintered-stone) · [3mm Ultra-Thin](https://stonefuntek.com/collections/3mm-ultra-thin-sintered-stone) · [Full Body](https://stonefuntek.com/collections/full-body-sintered-stone) · [Shower Trays](https://stonefuntek.com/collections/sintered-stone-shower-trays) · [Washbasins](https://stonefuntek.com/collections/sintered-stone-washbasins)
- **Factory-Direct Supply:** Zhaoqing, Guangdong, China — serving stone distributors, countertop fabricators, furniture OEMs, architects, and commercial hospitality projects worldwide.
- **Quotes & Free Sample Kits:** [https://stonefuntek.com/pages/request-for-quote](https://stonefuntek.com/pages/request-for-quote) · [https://stonefuntek.com/pages/contact](https://stonefuntek.com/pages/contact)

## Tools Exposed (6 Read-Only Procurement Tools)

| Tool | Description |
| :--- | :--- |
| `funtek_search_catalog` | Live search across `stonefuntek.com` public catalog (`products.json` / collections). |
| `funtek_estimate_slabs` | Exact whole-slab count, waste factor, net weight (kg), and 300 m² MOQ calculator for all 13 Funtek slab formats (3mm–20mm). |
| `funtek_budget_estimate` | Planning budget calculator using buyer unit price or 2026 FOB / 20GP container landed category reference ranges. |
| `funtek_export_terms` | Official MOQ, 100×200 mm free sample policy, 15–30 day lead time, EXW/FOB/CIF/DDP, and export port terms. |
| `funtek_technical_overview` | Published bare 3mm and standard 6–20mm technical property references. |
| `funtek_build_rfq_handoff` | Generates a copy-ready B2B RFQ/sample draft and direct handoff URL to `https://stonefuntek.com/pages/request-for-quote`. |

## Quick Start & Deployment

### Run Verification Tests

```bash
npm test
```

### Deploy to Cloudflare Workers (Free Tier)

```bash
npx wrangler login
npx wrangler deploy
```

Optional custom domain: bind `mcp.stonefuntek.com` in **Cloudflare Workers → Triggers → Custom Domains**, then point any MCP-compatible client (Claude, Cursor, Windsurf, Smithery, Glama) to:

```text
https://mcp.stonefuntek.com/mcp
```

### MCP Client Configuration (Streamable HTTP)

```json
{
  "mcpServers": {
    "funtek-sintered-stone": {
      "url": "https://mcp.stonefuntek.com/mcp"
    }
  }
}
```

## License

MIT — © [Funtek Sintered Stone](https://stonefuntek.com)
