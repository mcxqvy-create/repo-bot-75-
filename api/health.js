import { getConfig, PAPER_API_URL } from "../lib/config.js";

export default function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "method_not_allowed" });
  try {
    const config = getConfig({ requireCredentials: false });
    return res.status(200).json({
      ok: true,
      service: "spy-ny-open-paper-bot-75-percent-stop",
      version: "2.0.0",
      mode: "autonomous-alpaca-polling-75-percent-stop",
      stopDepth: 0.75,
      paperOnly: config.apiBaseUrl === PAPER_API_URL,
      botEnabled: config.botEnabled,
      dryRun: config.dryRun,
      allowedSymbol: config.allowedSymbol,
      schedulerConfigured: config.automationSecret.length >= 24
    });
  } catch (error) {
    return res.status(503).json({ ok: false, error: error.message });
  }
}
