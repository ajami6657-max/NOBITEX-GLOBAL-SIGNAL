import { createServer } from "node:http";
import { GlobalMarketProvider } from "./global/provider.js";

const provider = new GlobalMarketProvider();
const port = Number(process.env.PORT || 8080);

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  if (req.method === "GET" && url.pathname === "/health") {
    return sendJson(res, 200, { status: "ok", service: "nobitex-global-signal" });
  }

  if (req.method === "GET" && url.pathname === "/api/v1/global/status") {
    return sendJson(res, 200, await provider.getStatus());
  }

  if (req.method === "GET" && url.pathname === "/api/v1/signals/best") {
    const status = await provider.getStatus();
    if (!status.actionable) {
      return sendJson(res, 200, {
        status: "warming_up",
        reason: status.reason,
        signals: []
      });
    }
    return sendJson(res, 200, {
      status: "ready",
      signals: await provider.getBestSignals()
    });
  }

  return sendJson(res, 404, { error: "NOT_FOUND" });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`NOBITEX-GLOBAL-SIGNAL backend listening on ${port}`);
});
