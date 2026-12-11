"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const toolsHtml = fs.readFileSync(path.join(root, "tools.html"), "utf8").replace(/\r\n/g, "\n");
const suiteJs = fs.readFileSync(path.join(root, "portfolio-suite.js"), "utf8").replace(/\r\n/g, "\n");

const amcMatch = toolsHtml.match(/const AMC_REGISTRY = (\[[\s\S]*?\])\.map\(x=>x\.toLowerCase\(\)\);/);
assert.ok(amcMatch, "AMC_REGISTRY must exist in tools.html");
const noiseMatch = toolsHtml.match(/const NOISE_BLACKLIST = (\[[\s\S]*?\]);/);
assert.ok(noiseMatch, "NOISE_BLACKLIST must exist in tools.html");
const classifyStart = toolsHtml.indexOf("      function classifyFundSmart(name) {");
const classifyEnd = toolsHtml.indexOf("\n      }\n", classifyStart);
assert.ok(classifyStart >= 0 && classifyEnd > classifyStart, "classifyFundSmart must exist in tools.html");

const startMarker = "      async function parseCasTextPrecision(raw) {";
const endMarker = "\n      }\n\n      async function runGeminiExtraction";
const start = toolsHtml.indexOf(startMarker);
const end = toolsHtml.indexOf(endMarker, start);
assert.ok(start >= 0 && end > start, "CAS parser must exist in tools.html");

const parserSource = toolsHtml.slice(start, end + 8);
const classifySource = toolsHtml.slice(classifyStart, classifyEnd + 8);

const context = {
  AMC_REGISTRY: JSON.parse(amcMatch[1]).map(x => x.toLowerCase()),
  NOISE_BLACKLIST: JSON.parse(noiseMatch[1]),
  enrichWithLiveNav: async () => {},
  renderExtractedHoldings: () => {},
  console
};
vm.runInNewContext(
  classifySource + "\n" + parserSource + "\nthis.parseCasTextPrecision = parseCasTextPrecision;",
  context
);
const parse = context.parseCasTextPrecision;

test("parses scheme with explicit labels on a single row", async () => {
  const rows = await parse(
    "HDFC Flexi Cap Fund ISIN: INF204K01AB1 Folio No: 123456 Cost: 50000 Units: 500.000 01-Jan-2026 NAV: 100.00 Value: 50000"
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, "HDFC Flexi Cap Fund");
  assert.equal(rows[0].invested, 50000);
  assert.equal(rows[0].units, 500);
  assert.equal(rows[0].nav, 100);
  assert.equal(rows[0].value, 50000);
});

test("parses wrapped CAMS/KFintech fields cleanly", async () => {
  const rows = await parse([
    "HDFC Flexi Cap Fund",
    "ISIN: INF204K01AB1",
    "Folio No: 123456",
    "Cost Value: 50,000",
    "Closing Unit Balance: 500.000",
    "NAV Date: 01/01/2026",
    "NAV: 100.00",
    "Market Value: 50,000"
  ].join("\n"));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, "HDFC Flexi Cap Fund");
  assert.equal(rows[0].invested, 50000);
  assert.equal(rows[0].units, 500);
  assert.equal(rows[0].value, 50000);
});

test("parses multiple holdings without mixing their values", async () => {
  const rows = await parse([
    "HDFC Flexi Cap Fund INF204K01AB1 Folio No: 123456 Cost Value: 50000 Closing Unit Balance: 500.00 01-Jan-2026 NAV: 100.00 Market Value: 50000",
    "SBI Bluechip Fund INF879O01027 Folio No: 123457 Cost Value: 20000 Closing Unit Balance: 100.00 01-Jan-2026 NAV: 200.00 Market Value: 20000"
  ].join("\n"));
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, "HDFC Flexi Cap Fund");
  assert.equal(rows[1].name, "SBI Bluechip Fund");
  assert.equal(rows[0].invested, 50000);
  assert.equal(rows[1].invested, 20000);
  assert.equal(rows[0].value, 50000);
  assert.equal(rows[1].value, 20000);
});

test("parses multi-column CAMS/KFintech mixed statement lines and verifies units x NAV agreement", async () => {
  const page = [
    "Folio No. ISIN Scheme Name Cost Value (INR) Unit Balance NAV Date NAV (INR) Market Value (INR) Registrar",
    "1017896287 INF209K01165 B201G - Aditya Birla Sun Life Large & Mid Cap Fund 112,500.000 274.738 09-Oct-2026 898.69 246,904.29 CAMS",
    "91084710401 INF846KA1333 128MAGPG - Axis Multi-Asset Omni FOF 1,034,883.140 97,862.875 09-Oct-2026 10.4897 1,026,552.20 KFINTECH",
    "5407690/83 INF740K01037 D167 - DSP Flexi Cap Fund - Regular Plan 255,289.990 2,454.117 09-Oct-2026 97.587 239,489.92 CAMS"
  ].join("\n");
  const rows = await parse(page);
  assert.equal(rows.length, 3, JSON.stringify(rows));
  assert.equal(rows[0].value, 246904);
  assert.equal(rows[1].value, 1026552);
  assert.equal(rows[2].value, 239490);
  assert.ok(rows.every(r => r.dataQuality.includes("units") || r.dataQuality.includes("Explicit")));
});

test("ignores noise lines and totals", async () => {
  const rows = await parse([
    "Mutual Fund Investments are subject to market risks",
    "Grand Total Value: 500000"
  ].join("\n"));
  assert.equal(rows.length, 0);
});

test("preserves all seven portfolio engines and their browser exports", () => {
  for (const name of [
    "PortfolioAnalysis", "PortfolioLive", "PortfolioSignals", "PortfolioDayTrade",
    "PortfolioAdvisor", "PortfolioGuardian", "PortfolioPresenter"
  ]) {
    assert.match(suiteJs, new RegExp("window\\." + name + "\\s*="));
  }
});

test("inline JavaScript in tools and analyzer pages remains syntactically valid", () => {
  for (const file of ["tools.html", "portfolio-analyzer.html"]) {
    const html = fs.readFileSync(path.join(root, file), "utf8");
    const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
    let match;
    let index = 0;
    while ((match = scriptRe.exec(html))) {
      const attrs = match[1] || "";
      if (/\bsrc\s*=/.test(attrs)) continue;
      const type = (attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || "";
      if (type && !/(java|ecma)script|module/i.test(type)) continue;
      new vm.Script(match[2], { filename: file + ":inline-script-" + (++index) });
    }
    assert.ok(index > 0, file + " should contain inline application scripts");
  }
});
