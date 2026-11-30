#!/usr/bin/env node
// Draws the README illustrations: each plugin in use, in a desktop chat app
// layout (and one phone layout for Tax Dost). These are illustrations, not
// screenshots: every image carries an "Illustration" label, uses each plugin's
// own colours and no product logos.
//
// Usage: node scripts/illustrations/build.mjs
// Needs Google Chrome or Microsoft Edge installed (used headless to render).
// Writes packages/<name>/docs/illustrations/*.png

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ------------------------------------------------------------------ styles

const BASE_CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; color: #2b2a27; background: #e9e7e1; }
code, .mono { font-family: "Cascadia Mono", Consolas, "SF Mono", monospace; }
.badge { position: absolute; top: 14px; right: 18px; font-size: 12px; letter-spacing: .04em; text-transform: uppercase;
  color: #6b6860; background: #fff; border: 1px solid #d9d6cc; border-radius: 999px; padding: 3px 10px; z-index: 5; }
.table { width: 100%; border-collapse: collapse; font-size: 14px; margin: 8px 0 4px; }
.table th { text-align: left; font-weight: 600; color: #57544c; border-bottom: 1px solid #dedad0; padding: 7px 10px; }
.table td { border-bottom: 1px solid #ebe8df; padding: 7px 10px; vertical-align: top; }
.table td.num { text-align: right; font-variant-numeric: tabular-nums; }
.tool { display: flex; align-items: center; gap: 10px; font-size: 13.5px; color: #57544c; background: #f3f1ea;
  border: 1px solid #e3e0d6; border-radius: 8px; padding: 7px 11px; margin: 6px 0; }
.tool .ok { color: #2f8f5b; font-weight: 700; }
.tool code { color: #2b2a27; }
.note { font-size: 14px; color: #57544c; border-left: 3px solid var(--accent); padding: 4px 0 4px 12px; margin: 10px 0; }
.disclaimer { font-size: 13.5px; color: #6b6860; font-style: italic; margin-top: 12px; }
p { font-size: 15px; line-height: 1.55; margin: 6px 0; }
h4 { font-size: 15px; margin: 14px 0 4px; }
.pill { display: inline-block; font-size: 12px; border-radius: 999px; padding: 2px 9px; font-weight: 600; }
.pill.run { background: #fff2d6; color: #8a5a00; }
.pill.done { background: #dff3e7; color: #1f6b43; }
.pill.wait { background: #ecebe6; color: #6b6860; }
.pill.warn { background: #fde2dc; color: #a0331c; }
`;

function desktop({ title, accent, sessions, active, messages, side = "" }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
:root { --accent: ${accent}; }
.window { position: relative; width: 1400px; height: 880px; background: #faf9f6; border-radius: 12px; overflow: hidden;
  box-shadow: 0 18px 50px rgba(0,0,0,.18); display: grid; grid-template-rows: 40px 1fr; margin: 0; }
.titlebar { display: flex; align-items: center; gap: 8px; padding: 0 16px; background: #f1efe9; border-bottom: 1px solid #e3e0d6; }
.dot { width: 12px; height: 12px; border-radius: 50%; background: #d9d6cc; }
.titlebar .t { margin-left: 14px; font-size: 13px; color: #6b6860; }
.body { display: grid; grid-template-columns: 250px 1fr ${side ? "330px" : ""}; min-height: 0; }
.sidebar { background: #f1efe9; border-right: 1px solid #e3e0d6; padding: 16px 12px; }
.newbtn { font-size: 14px; border: 1px solid #d9d6cc; background: #fff; border-radius: 8px; padding: 8px 12px; margin-bottom: 18px; }
.label { font-size: 12px; color: #8a877e; text-transform: uppercase; letter-spacing: .05em; margin: 10px 6px 6px; }
.sess { font-size: 14px; padding: 8px 10px; border-radius: 8px; color: #45423b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sess.active { background: #e4e1d8; color: #2b2a27; font-weight: 600; }
.main { display: grid; grid-template-rows: 1fr auto; min-height: 0; }
.chat { padding: 28px 56px 10px; overflow: hidden; }
.col { max-width: 780px; margin: 0 auto; }
.user { margin: 0 0 18px auto; width: fit-content; max-width: 640px; background: #ecebe4; border-radius: 14px; padding: 10px 15px; font-size: 15px; }
.user code { color: var(--accent); font-weight: 600; }
.assistant { margin-bottom: 18px; }
.composer { margin: 0 56px 22px; }
.composer .box { max-width: 780px; margin: 0 auto; border: 1px solid #d9d6cc; background: #fff; border-radius: 14px; padding: 14px 16px;
  color: #8a877e; font-size: 15px; display: flex; justify-content: space-between; }
.composer .send { width: 30px; height: 30px; border-radius: 8px; background: var(--accent); }
.side { border-left: 1px solid #e3e0d6; background: #f6f4ee; padding: 20px 18px; }
.side h3 { font-size: 14px; margin-bottom: 12px; color: #45423b; }
</style></head><body>
<div class="window"><div class="badge">Illustration</div>
  <div class="titlebar"><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="t">${esc(title)}</span></div>
  <div class="body">
    <div class="sidebar"><div class="newbtn">+ New session</div><div class="label">Sessions</div>
      ${sessions.map((s, i) => `<div class="sess${i === active ? " active" : ""}">${esc(s)}</div>`).join("")}
    </div>
    <div class="main"><div class="chat"><div class="col">${messages}</div></div>
      <div class="composer"><div class="box"><span>Reply...</span><span class="send"></span></div></div></div>
    ${side ? `<div class="side">${side}</div>` : ""}
  </div>
</div></body></html>`;
}

function phone({ accent, title, messages }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}
:root { --accent: ${accent}; }
body { background: #e9e7e1; }
.phone { position: relative; width: 430px; height: 900px; margin: 0 auto; background: #1f1f1f; border-radius: 54px; padding: 14px; }
.screen { width: 100%; height: 100%; background: #faf9f6; border-radius: 42px; overflow: hidden; display: grid; grid-template-rows: 54px 50px 1fr 84px; }
.status { display: flex; justify-content: space-between; align-items: end; padding: 0 30px 6px; font-size: 14px; font-weight: 600; }
.top { display: flex; align-items: center; justify-content: center; font-size: 15px; font-weight: 600; border-bottom: 1px solid #e3e0d6; }
.chat { padding: 16px 18px; overflow: hidden; }
.user { margin: 0 0 14px auto; width: fit-content; max-width: 320px; background: #ecebe4; border-radius: 16px; padding: 10px 13px; font-size: 14.5px; line-height: 1.45; }
p { font-size: 14.5px; }
.table { font-size: 13px; }
.composer { padding: 12px 16px 26px; }
.composer .box { border: 1px solid #d9d6cc; background: #fff; border-radius: 22px; padding: 12px 16px; color: #8a877e; font-size: 14.5px; }
.badge { top: 70px; right: 34px; }
</style></head><body>
<div class="phone"><div class="badge">Illustration</div><div class="screen">
  <div class="status"><span>9:41</span><span>&#9679;&#9679;&#9679;</span></div>
  <div class="top">${esc(title)}</div>
  <div class="chat">${messages}</div>
  <div class="composer"><div class="box">Reply...</div></div>
</div></div></body></html>`;
}

// ------------------------------------------------------------------ scenes

const tool = (text) => `<div class="tool"><span class="ok">&#10003;</span><span>${text}</span></div>`;

const SCENES = [
  {
    pkg: "feature-orchestra",
    file: "orchestrate-feature.png",
    size: [1400, 880],
    html: desktop({
      title: "Code  -  shop-web",
      accent: "#5a63c8",
      sessions: ["Order history page", "Review PR 214", "Checkout flaky test", "KB: payments module"],
      active: 0,
      messages: `
<div class="user"><code>/feature-orchestra:orchestrate-feature</code> Order history page, legacy source ../legacy-app, requirements in ticket PROJ-123</div>
<div class="assistant">
  ${tool("Skill <code>feature-orchestra:orchestrate-feature</code>")}
  ${tool("Read ticket <code>PROJ-123</code> from Jira via <code>tracker-workflows</code>")}
  <p>Team <b>web</b> is running the pipeline in worktree <code>feat-order-history</code>. Requirements and the legacy behaviour are mapped; the build wave is in progress.</p>
  <table class="table">
    <tr><th>Stage</th><th>Agent</th><th>Status</th></tr>
    <tr><td>Requirements and acceptance criteria</td><td>ba-analyst</td><td><span class="pill done">done</span></td></tr>
    <tr><td>Legacy parity: 14 behaviours</td><td>legacy-analyst</td><td><span class="pill done">done</span></td></tr>
    <tr><td>Plan: 9 tasks in 3 waves</td><td>planner</td><td><span class="pill done">done</span></td></tr>
    <tr><td>OrderHistoryTable, filters, empty state</td><td>frontend-dev</td><td><span class="pill run">running</span></td></tr>
    <tr><td>GET /api/orders with cursor paging</td><td>backend-dev</td><td><span class="pill run">running</span></td></tr>
    <tr><td>Unit tests (90% gate) and Playwright flows</td><td>test wave</td><td><span class="pill wait">next</span></td></tr>
    <tr><td>QA, security and performance review</td><td>review wave</td><td><span class="pill wait">next</span></td></tr>
    <tr><td>Open pull request</td><td>git-ops</td><td><span class="pill wait">next</span></td></tr>
  </table>
  <div class="note">I will only stop for a business decision. The merge stays with you.</div>
</div>`,
      side: `<h3>Team web  -  5 of 9 tasks</h3>
  ${tool("ba-analyst")}${tool("legacy-analyst")}${tool("planner")}
  <div class="tool"><span class="pill run">run</span><span>frontend-dev</span></div>
  <div class="tool"><span class="pill run">run</span><span>backend-dev</span></div>
  <div class="tool"><span class="pill wait">wait</span><span>unit-test-engineer</span></div>
  <div class="tool"><span class="pill wait">wait</span><span>e2e-playwright</span></div>
  <div class="tool"><span class="pill wait">wait</span><span>qa / security / perf</span></div>`,
    }),
  },
  {
    pkg: "manager-kit",
    file: "usage-and-leads.png",
    size: [1400, 880],
    html: desktop({
      title: "Code  -  my-assistant",
      accent: "#c9952b",
      sessions: ["Manager", "Morning triage", "Lead: fix-login-redirect", "Weekly report"],
      active: 0,
      messages: `
<div class="user"><code>/manager-kit:usage</code></div>
<div class="assistant">
  ${tool("Bash <code>npx claude-manager-kit@1.1.1 usage</code>")}
  <table class="table">
    <tr><th>Account</th><th>Where</th><th>Window</th><th class="num">Used</th><th>Resets</th></tr>
    <tr><td>main</td><td>this computer</td><td>5-hour</td><td class="num">42%</td><td>16:00</td></tr>
    <tr><td>lead-1</td><td>this computer</td><td>5-hour</td><td class="num">12%</td><td>17:20</td></tr>
    <tr><td>build-box</td><td>ssh dev@build-box</td><td>5-hour</td><td class="num"><span class="pill warn">88%</span></td><td>16:30</td></tr>
    <tr><td>main</td><td>this computer</td><td>weekly</td><td class="num">61%</td><td>Mon 09:00</td></tr>
  </table>
  <div class="note">build-box is above 85% of its 5-hour window. I will not start new work there until 16:30.</div>
</div>
<div class="user"><code>/manager-kit:lead</code> status</div>
<div class="assistant">
  ${tool("Bash <code>npx claude-manager-kit@1.1.1 lead status</code>")}
  <table class="table">
    <tr><th>Job</th><th>Lead</th><th>Status</th><th>Last update</th></tr>
    <tr><td>fix-login-redirect</td><td>lead-1</td><td><span class="pill run">running</span></td><td>2 min ago</td></tr>
    <tr><td>api-pagination</td><td>build-box</td><td><span class="pill done">done</span></td><td>result ready</td></tr>
  </table>
  <p>api-pagination finished with a question: <i>"Keep page size 50 or make it configurable?"</i> Want me to answer it, or will you?</p>
</div>`,
    }),
  },
  {
    pkg: "tax-dost",
    file: "calculate-desktop.png",
    size: [1400, 880],
    html: desktop({
      title: "Code  -  my-taxes",
      accent: "#0e5c55",
      sessions: ["Tax return TY2026", "Wealth statement", "Checklist"],
      active: 0,
      messages: `
<div class="user"><code>/tax-dost:calculate</code> I am salaried. Gross salary Rs. 3,000,000 for tax year 2026, employer withheld Rs. 200,000.</div>
<div class="assistant">
  ${tool("Skill <code>tax-dost:tax-dost</code>  -  references for tax year 2026")}
  <p>Tax Dost is an unofficial community tool. It is not affiliated with FBR or the Government of Pakistan.</p>
  <table class="table">
    <tr><th>Step</th><th class="num">Amount</th></tr>
    <tr><td>Taxable salary income</td><td class="num">Rs. 3,000,000</td></tr>
    <tr><td>Slab tax: Rs. 116,000 + 23% of Rs. 800,000</td><td class="num">Rs. 300,000</td></tr>
    <tr><td>Surcharge (income below Rs. 10 million)</td><td class="num">Rs. 0</td></tr>
    <tr><td>Less: tax withheld by employer</td><td class="num">(Rs. 200,000)</td></tr>
    <tr><td><b>Balance payable</b></td><td class="num"><b>Rs. 100,000</b></td></tr>
  </table>
  <h4>Reliefs to check</h4>
  <p>Section 61 donations, Section 63 approved pension fund, Section 63A low-cost housing loan, Section 60D education. Run <code>/tax-dost:reliefs</code> for conditions and proof.</p>
  <p class="disclaimer">Guidance only, not a substitute for a licensed tax practitioner. You are responsible for what you file.</p>
</div>`,
    }),
  },
  {
    pkg: "tax-dost",
    file: "freelancer-mobile.png",
    size: [460, 930],
    html: phone({
      accent: "#0e5c55",
      title: "Tax Dost",
      messages: `
<div class="user">Main freelancer hoon. Is saal clients se $18,000 aaye, PSEB registered hoon aur ATL par hoon. Kitna tax banega?</div>
<p>Tax Dost ek unofficial community tool hai, FBR se affiliated nahin.</p>
<table class="table">
  <tr><td>Export receipts (at Rs. 280)</td><td class="num">Rs. 5,040,000</td></tr>
  <tr><td>Section 154A, PSEB, ATL rate</td><td class="num">0.25%</td></tr>
  <tr><td><b>Final tax</b></td><td class="num"><b>Rs. 12,600</b></td></tr>
</table>
<p>Yeh final tax hai, bank ne remittance par kaat liya hoga. Har payment ka PRC ya encashment certificate sambhal kar rakhein. Rate tax year 2024 se 2026 tak ka hai.</p>
<p class="disclaimer">Guidance only, not a substitute for a licensed tax practitioner.</p>
<div class="user">Wealth statement mein kya likhun?</div>
<p>Pichle saal ka closing figure is saal ka opening banega. Phir income, remittances aur kharche jor kar closing tak reconcile karein. Assets cost par likhein, market value par nahin. <code>/tax-dost:wealth-statement</code> se table bana deta hoon.</p>`,
    }),
  },
  {
    pkg: "tax-dost",
    file: "file-iris-desktop.png",
    size: [1400, 880],
    html: desktop({
      title: "Code  -  my-taxes",
      accent: "#0e5c55",
      sessions: ["Tax return TY2026", "Wealth statement", "Checklist"],
      active: 0,
      messages: `
<div class="user"><code>/tax-dost:file-iris</code> browser</div>
<div class="assistant">
  ${tool("Skill <code>tax-dost:tax-dost</code>")}
  <p>Browser help is on, as you asked. Please log in to IRIS yourself; I never type passwords, PINs or OTPs. Tell me when you are on the return screen.</p>
</div>
<div class="user">Logged in, I am on Income from Salary.</div>
<div class="assistant">
  <h4>Screen: Income from Salary  -  values I will enter</h4>
  <table class="table">
    <tr><th>Field</th><th class="num">Value</th></tr>
    <tr><td>Pay, wages or other remuneration</td><td class="num">3,000,000</td></tr>
    <tr><td>Tax deducted at source (Section 149)</td><td class="num">200,000</td></tr>
    <tr><td>Tax year</td><td class="num">2026</td></tr>
  </table>
  <div class="note">Reply "confirm" and I will fill only these fields. I will not press Submit: you review and submit the return yourself.</div>
  <p class="disclaimer">Guidance only, not a substitute for a licensed tax practitioner. You are responsible for what you file.</p>
</div>`,
    }),
  },
];

// ------------------------------------------------------------------ render

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error("Chrome or Edge not found. Set CHROME_PATH.");
  return found;
}

const browser = findBrowser();
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "illustrations-"));
for (const scene of SCENES) {
  const outDir = path.join(ROOT, "packages", scene.pkg, "docs", "illustrations");
  fs.mkdirSync(outDir, { recursive: true });
  const htmlFile = path.join(tmp, `${scene.pkg}-${scene.file}.html`);
  fs.writeFileSync(htmlFile, scene.html.replace("<body>", `<body style="padding:20px">`));
  const out = path.join(outDir, scene.file);
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
    `--window-size=${scene.size[0] + 40},${scene.size[1] + 40}`, `--screenshot=${out}`, pathToFileURL(htmlFile).href,
  ], { stdio: "ignore" });
  console.log(`${path.relative(ROOT, out)}  ${(fs.statSync(out).size / 1024).toFixed(0)} KiB`);
}
fs.rmSync(tmp, { recursive: true, force: true });
