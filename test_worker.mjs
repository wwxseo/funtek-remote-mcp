import worker from "./src/worker.js";

function req(method, path, body) {
  return new Request("https://mcp.stonefuntek.com" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
}

(async () => {
  const health = await (await worker.fetch(req("GET", "/health"))).json();
  if (!health.ok || health.tools.length !== 15) {
    throw new Error("Health failed: " + JSON.stringify(health));
  }

  const init = await (await worker.fetch(req("POST", "/mcp", { jsonrpc: "2.0", id: 1, method: "initialize" }))).json();
  if (init.result.protocolVersion !== "2025-03-26") throw new Error("Init failed");

  const list = await (await worker.fetch(req("POST", "/mcp", { jsonrpc: "2.0", id: 2, method: "tools/list" }))).json();
  if (list.result.tools.length !== 15) throw new Error("Expected 15 tools, got " + list.result.tools.length);

  const est = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 3, method: "tools/call",
    params: { name: "funtek_estimate_slabs", arguments: { format: "1000x3000x3", area_m2: 300, waste_percent: 5 } }
  }))).json();
  const estData = est.result.structuredContent;
  if (estData.slabs !== 105 || estData.ordered_m2 !== 315 || estData.approx_net_kg !== 2677.5) {
    throw new Error("Estimate mismatch: " + JSON.stringify(estData));
  }

  const ship = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 4, method: "tools/call",
    params: { name: "funtek_shipping_plan", arguments: { format: "1600x3200x12", slabs: 120, term: "CIF", destination: "Singapore" } }
  }))).json();
  if (ship.result.structuredContent.estimated_20gp_containers !== 1) {
    throw new Error("Shipping plan mismatch: " + JSON.stringify(ship.result.structuredContent));
  }

  const bud = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 5, method: "tools/call",
    params: { name: "funtek_budget", arguments: { ordered_m2: 51.2, unit_price: 31, currency: "USD", freight_total: 750, insurance: 50 } }
  }))).json();
  if (bud.result.structuredContent.scenarios[0].known_per_ordered_m2 !== 46.63) {
    throw new Error("Budget mismatch: " + JSON.stringify(bud.result.structuredContent));
  }

  const fg = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 6, method: "tools/call",
    params: { name: "funtek_finished_goods", arguments: { kind: "tray", width_mm: 900, length_mm: 1200, count: 10 } }
  }))).json();
  if (!fg.result.structuredContent.estimated_net_kg) throw new Error("Finished goods failed");

  const lc = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 7, method: "tools/call",
    params: {
      name: "funtek_lifecycle_cost",
      arguments: {
        currency: "USD",
        years: 15,
        alternatives: [
          { material: "Funtek Sintered Stone", initial: 5000, yearly: 50 },
          { material: "Natural Marble", initial: 4500, yearly: 300, replacements: 1, unit_replacement_cost: 2000 }
        ]
      }
    }
  }))).json();
  if (lc.result.structuredContent.scenarios.length !== 2) throw new Error("Lifecycle failed");

  const quote = await (await worker.fetch(req("POST", "/mcp", {
    jsonrpc: "2.0", id: 8, method: "tools/call",
    params: { name: "funtek_draft_quote", arguments: { intent: "quote", product_name: "Putty Pure White 3mm", format: "1000x3000x3", slabs: 105, term: "CIF", destination: "Singapore" } }
  }))).json();
  if (quote.result.structuredContent.submitted !== false) throw new Error("Draft quote submitted should be false");

  console.log("REMOTE_MCP_V2_TESTS_PASSED: 15 tools verified (slabs, 20GP shipping, budget, finished goods, lifecycle, RFQ)");
})().catch((e) => {
  console.error("WORKER_TEST_FAILED:", e);
  process.exit(1);
});
