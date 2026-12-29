// JSC ES module test for funtek-remote-mcp/src/worker.js
globalThis.Response = class Response {
  constructor(body, init = {}) { this._body = body; this.status = init.status || 200; this.headers = init.headers || {}; }
  async json() { return JSON.parse(this._body); }
  async text() { return String(this._body ?? ""); }
};
globalThis.URL = class URL {
  constructor(u) {
    const m = u.match(/^(https?:\/\/[^/?#]+)(\/[^?#]*)?/);
    this.origin = m[1];
    this.pathname = m[2] || "/";
  }
};

import worker from "./src/worker.js";

function req(method, path, body) {
  return { method, url: "https://mcp.stonefuntek.com" + path, async json() { return body; } };
}

(async () => {
  const health = await (await worker.fetch(req("GET", "/health"))).json();
  if (!health.ok || health.tools.length !== 6) throw new Error("Health failed: " + JSON.stringify(health));

  const init = await (await worker.fetch(req("POST", "/mcp", { jsonrpc: "2.0", id: 1, method: "initialize" }))).json();
  if (init.result.protocolVersion !== "2025-03-26") throw new Error("Init failed");

  const list = await (await worker.fetch(req("POST", "/mcp", { jsonrpc: "2.0", id: 2, method: "tools/list" }))).json();
  if (list.result.tools.length !== 6) throw new Error("List failed");

  const est = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 3, method: "tools/call",
    params: { name: "funtek_estimate_slabs", arguments: { format: "1000x3000x3", area_m2: 300, waste_percent: 5 } }
  }))).json();
  const estData = est.result.structuredContent;
  if (estData.slabs !== 105 || estData.ordered_m2 !== 315 || estData.approx_net_kg !== 2677.5) {
    throw new Error("Estimate mismatch: " + JSON.stringify(estData));
  }

  const bud = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 4, method: "tools/call",
    params: { name: "funtek_budget_estimate", arguments: { ordered_m2: 51.2, unit_price: 31, currency: "USD", freight_total: 750, insurance: 50 } }
  }))).json();
  const budData = bud.result.structuredContent;
  if (budData.scenarios[0].known_per_ordered_m2 !== 46.63) {
    throw new Error("Budget mismatch: " + JSON.stringify(budData));
  }

  const rfq = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 5, method: "tools/call",
    params: { name: "funtek_build_rfq_handoff", arguments: { intent: "quote", product_name: "Putty Pure White 3mm", format: "1000x3000x3", slabs: 105, term: "CIF", destination_port: "Singapore" } }
  }))).json();
  if (rfq.result.structuredContent.submitted !== false) throw new Error("RFQ submitted should be false");

  console.log("REMOTE_MCP_WORKER_TESTS_PASSED: 6 tools, 105 slabs / 2677.5 kg / $46.63/m2 verified");
})().catch(e => { console.error("WORKER_TEST_FAILED:", e); process.exit(1); });
