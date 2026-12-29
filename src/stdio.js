#!/usr/bin/env node
/**
 * Zero-dependency MCP stdio transport wrapper for funtek-remote-mcp.
 * Bridges newline-delimited JSON-RPC 2.0 over stdin/stdout to src/worker.js
 * so MCP registries (Glama, Claude Desktop, Cursor, Docker) can run and
 * introspect all 15 Funtek tools locally without Cloudflare Workers.
 */
import readline from "node:readline";
import worker from "./worker.js";

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity
});

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  try {
    const req = new Request("https://mcp.stonefuntek.com/mcp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: trimmed
    });
    const res = await worker.fetch(req);
    if (res.status === 202 || res.status === 204) return;
    const text = await res.text();
    if (text && text.trim()) {
      process.stdout.write(text.trim() + "\n");
    }
  } catch (err) {
    const errResp = {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32603, message: String(err?.message || err) }
    };
    process.stdout.write(JSON.stringify(errResp) + "\n");
  }
});
