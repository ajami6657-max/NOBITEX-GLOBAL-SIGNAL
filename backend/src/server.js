import { createServer } from "node:http";
import { DomesticMarketProvider } from "./domestic/provider.js";
import { GlobalMarketProvider } from "./global/provider.js";

const providers = {
  domestic: new DomesticMarketProvider(),
  global: new GlobalMarketProvider()
};
const port = Number(process.env.PORT || 8080);

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(body));
}

async function sendBestSignals(res, scope) {
  const provider = providers[scope];
  const status = await provider.getStatus();
  if (!status.actionable) {
    return sendJson(res, 200, {
      marketScope: scope,
      status: "warming_up",
      reason: status.reason,
      signals: []
    });
  }
  return sendJson(res, 200, {
    marketScope: scope,
    status: "ready",
    signals: await provider.getBestSignals()
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  if (req.method === "GET" && url.pathname === "/health") {
    return sendJson(res, 200, {
      status: "ok",
      service: "nobitex-market-signal",
      marketScopes: ["domestic", "global"]
    });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/domestic/status") {
    return sendJson(res, 200, await providers.domestic.getStatus());
  }


  if (req.method === "GET" && url.pathname === "/api/v1/domestic/candles") {
    const fromParam = url.searchParams.get("from");
    const result = await providers.domestic.getCandles({
      symbol: url.searchParams.get("symbol"),
      resolution: url.searchParams.get("resolution"),
      to: Number(url.searchParams.get("to")),
      from: fromParam === null ? undefined : Number(fromParam),
      countback: url.searchParams.has("countback") ? Number(url.searchParams.get("countback")) : 250
    });
    return sendJson(res, result.status === "invalid_request" ? 400 : 200, result);
  }

  if (req.method === "GET" && url.pathname === "/api/v1/global/status") {
    return sendJson(res, 200, await providers.global.getStatus());
  }

  if (req.method === "GET" && url.pathname === "/api/v1/signals/best") {
    const scope = url.searchParams.get("scope") || "global";
    if (!Object.hasOwn(providers, scope)) {
      return sendJson(res, 400, { error: "INVALID_MARKET_SCOPE" });
    }
    return sendBestSignals(res, scope);
  }

  return sendJson(res, 404, { error: "NOT_FOUND" });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`NOBITEX-MARKET-SIGNAL backend listening on ${port}`);
});
