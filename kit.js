// DegenKit: built-in tools, plain-English Safety Check, Academy, glossary, search and market strip.
// Loaded after the main script, so it can use $, esc, fmt, toast, store, coin, mission and loadCoin.
const num = (v) => { const n = parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, "")); return isNaN(n) ? 0 : n; };
const usd = (n, d) => !isFinite(n) ? "—" : (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-GB", { maximumFractionDigits: d ?? (Math.abs(n) < 10 ? 2 : 0) });
const pct = (n, d = 1) => !isFinite(n) ? "—" : (n > 0 ? "+" : "") + n.toFixed(d) + "%";
const big = (n) => !isFinite(n) ? "—" : n.toLocaleString("en-GB", { maximumFractionDigits: 0 });
function tiny(p) { if (!isFinite(p) || p <= 0) return "—"; if (p >= 0.01) return "$" + p.toFixed(p >= 1 ? 2 : 4); const s = p.toFixed(20).split(".")[1]; const z = s.match(/^0*/)[0].length; const sub = String(z).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[d]).join(""); return "$0.0" + sub + s.slice(z, z + 4); }
const MKT = { sol: 0, gbp: 0 };

// ---------- tools ----------
const TCATS = [["all", "All"], ["trade", "Trading"], ["pump", "Pump.fun"], ["safe", "Safety"], ["conv", "Converters"], ["dev", "For devs"]];
const TCC = { trade: "#ffc93c", pump: "#b6ff3b", safe: "#ffb3c7", conv: "#7bdff2", dev: "#c4b0ff" };
const TL = [
  { id: "pos", c: "trade", n: "Position size", d: "How much to put in so one bad trade can't wreck you.",
    f: [["acct", "Your trading bag ($)", 1000], ["risk", "Most you'll lose on this trade (% of bag)", 2], ["stop", "Where you'll cut it (% drop)", 30]],
    r: (v) => { const loss = v.acct * v.risk / 100, size = v.stop ? loss / (v.stop / 100) : 0, capped = Math.min(size, v.acct);
      return { rows: [["Put in up to", usd(capped)], ["If it hits your stop you lose", usd(Math.min(loss, capped))], ["Share of your bag", (v.acct ? capped / v.acct * 100 : 0).toFixed(1) + "%"]], v: size > v.acct ? ["warn", "Your stop is so tight this works out bigger than your whole bag, so it's capped at your bag."] : null }; },
    x: "Pros risk 1–2% of their bag per trade. Pick your max loss first, then where you'll sell if it goes wrong. The tool works out how much to buy so a loss stays small. In memecoins a 30–50% drop can happen in minutes, so set your stop wide and your size small." },
  { id: "pnl", c: "trade", n: "Profit & loss", d: "What you'd walk away with after fees.",
    f: [["in", "You put in ($)", 100], ["e", "Entry market cap ($)", 50000], ["x", "Sell market cap ($)", 250000], ["fee", "Fee per trade (%)", 1]],
    r: (v) => { const f = v.fee / 100, back = v.e ? v.in * (1 - f) * (v.x / v.e) * (1 - f) : 0, p = back - v.in;
      return { rows: [["You'd get back", usd(back)], ["Profit", usd(p)], ["Return", pct(v.in ? p / v.in * 100 : 0, 0)]] }; },
    x: "Your return depends on the market cap at entry and exit, not the price. Fees come off both the buy and the sell. Check your app's fee: pump.fun, Axiom, GMGN and Telegram bots all charge around 1% per trade." },
  { id: "avg", c: "trade", n: "Average entry", d: "Bought more than once? See your real entry.",
    f: [["a1", "Buy 1 ($)", 100], ["m1", "Buy 1 market cap ($)", 80000], ["a2", "Buy 2 ($)", 100], ["m2", "Buy 2 market cap ($)", 40000], ["a3", "Buy 3 ($)", 0], ["m3", "Buy 3 market cap ($)", 0]],
    r: (v) => { const b = [[v.a1, v.m1], [v.a2, v.m2], [v.a3, v.m3]].filter(([a, m]) => a > 0 && m > 0), tot = b.reduce((s, [a]) => s + a, 0), units = b.reduce((s, [a, m]) => s + a / m, 0), avg = units ? tot / units : 0;
      return { rows: [["Average entry MC", usd(avg)], ["Total put in", usd(tot)], ["MC for a 2x on everything", usd(avg * 2)]] }; },
    x: "Buying more on the way down (averaging down) lowers your average entry, but it also means more money in a coin that's falling. Your break-even is the average, not your first buy." },
  { id: "tp", c: "trade", n: "Take-profit plan", d: "Plan your sells before you buy.",
    f: [["in", "You put in ($)", 100], ["e", "Entry market cap ($)", 50000], ["x1", "First target (x)", 2], ["p1", "Sell at first target (% of bag)", 50], ["x2", "Second target (x)", 5], ["p2", "Sell at second target (%)", 25], ["x3", "Third target (x)", 10], ["p3", "Sell at third target (%)", 15]],
    r: (v) => { const t = [[v.x1, v.p1], [v.x2, v.p2], [v.x3, v.p3]]; let tot = 0; const rows = t.map(([x, p]) => { const c = v.in * x * p / 100; tot += c; return [`At ${x}x (${fmt(v.e * x)} MC) sell ${p}%`, usd(c)]; });
      const left = 100 - v.p1 - v.p2 - v.p3; rows.unshift(["Total taken out", usd(tot)]); rows.push(["Moonbag left", left + "% · worth " + usd(v.in * v.x3 * left / 100) + " at " + v.x3 + "x"]);
      return { rows, v: left < 0 ? ["bad", "You're selling more than 100% of your bag. Lower the percentages."] : v.x1 * v.p1 >= 100 ? ["ok", "Your first sell gets your initial back, so everything after is profit."] : ["warn", "Your first sell doesn't get your initial back yet. Selling " + Math.ceil(100 / v.x1) + "% at " + v.x1 + "x would."] }; },
    x: "Percentages are of your original bag. A common plan is to take your initial out at 2x, then sell a bit more at each target and keep a small moonbag. Writing it down stops you panic selling or holding a runner all the way back down." },
  { id: "be", c: "trade", n: "Break-even after fees", d: "How much a coin must go up just to cover fees.",
    f: [["in", "Buy size ($)", 50], ["fee", "Fee per trade (%)", 1], ["net", "Network + priority fee per trade (SOL)", 0.001], ["sol", "SOL price ($)", 0, "sol"]],
    r: (v) => { const f = v.fee / 100, n = v.net * v.sol, need = (v.in + 2 * n) / (1 - f), pos = v.in * (1 - f), move = pos ? (need / pos - 1) * 100 : 0;
      return { rows: [["Coin must go up", "+" + move.toFixed(1) + "%"], ["Fees for one buy and sell", usd(v.in * f + need * f + 2 * n)]], v: move > 10 ? ["warn", "Fees eat a big chunk at this size. Fewer, bigger trades lose less to fees."] : null }; },
    x: "Every buy and sell pays a platform or bot fee plus a small Solana network fee. On small buys the fixed fees hurt the most. Raise your priority fee only when you need speed." },
  { id: "rr", c: "trade", n: "Risk / reward", d: "Is this trade even worth taking?",
    f: [["e", "Entry market cap ($)", 100000], ["s", "Stop (sell if it drops to) ($)", 70000], ["t", "Target market cap ($)", 300000]],
    r: (v) => { const risk = v.e ? (v.e - v.s) / v.e : 0, rew = v.e ? (v.t - v.e) / v.e : 0, R = risk > 0 ? rew / risk : 0;
      return { rows: [["Risk : reward", "1 : " + R.toFixed(1)], ["You risk", pct(-risk * 100, 0)], ["You could make", pct(rew * 100, 0)], ["Win rate needed to break even", (R > 0 ? 100 / (1 + R) : 0).toFixed(0) + "%"]], v: R >= 3 ? ["ok", "Good setup: you can be wrong most of the time and still come out ahead."] : R >= 1.5 ? ["warn", "Okay, but you need to be right fairly often."] : ["bad", "You're risking more than you stand to make."] }; },
    x: "Compare what you could lose with what you could make. At 1 : 3 you only need to win 1 trade in 4 to break even. Below 1 : 1 you need to be right more often than not, which almost nobody is." },
  { id: "ev", c: "trade", n: "Is my strategy working?", d: "Expected value from your win rate.",
    f: [["w", "Win rate (%)", 30], ["aw", "Average win (%)", 120], ["al", "Average loss (%)", 40]],
    r: (v) => { const w = v.w / 100, ev = w * v.aw - (1 - w) * v.al;
      return { rows: [["Average result per trade", pct(ev, 1)], ["20 trades of $100 would make", usd(20 * ev)]], v: ev > 0 ? ["ok", "On these numbers your strategy makes money over time."] : ["bad", "On these numbers you lose money over time. Cut losses faster or let winners run longer."] }; },
    x: "You don't need to win most trades. You need your wins to be bigger than your losses. Keep a note of every trade for a week, then put the real numbers in here." },
  { id: "moon", c: "pump", n: "Moon maths", d: "What your bag would be worth if it runs.",
    f: [["in", "You put in ($)", 100], ["e", "Entry market cap ($)", 20000], ["t", "Target market cap ($)", 1000000]],
    q: [["Target", "t", [["100K", 1e5], ["1M", 1e6], ["10M", 1e7], ["100M", 1e8], ["1B", 1e9]]]],
    r: (v) => { const x = v.e ? v.t / v.e : 0; return { rows: [["Your bag would be", usd(v.in * x)], ["That's", (x >= 10 ? Math.round(x) : x.toFixed(2)) + "x"]] }; },
    x: "Only the market cap matters. If you buy at $20K and it reaches $1M, that's 50x. Load a coin and its current MC fills in. This is maths, not a prediction: most coins never get there." },
  { id: "mcp", c: "pump", n: "Price ⇄ market cap", d: "Turn a tiny price into a market cap and back.",
    f: [["sup", "Total supply", 1000000000], ["mc", "Market cap ($)", 1000000]],
    r: (v) => { const p = v.sup ? v.mc / v.sup : 0; return { rows: [["Price per token", tiny(p)], ["Tokens for $100", p ? big(100 / p) : "—"], ["Price in full", p ? "$" + p.toFixed(12).replace(/0+$/, "") : "—"]] }; },
    x: "Market cap = price × supply. Pump.fun coins all have 1 billion tokens, so $1M MC means $0.001 a token. The little number after 0.0 counts the extra zeros: $0.0₄52 is $0.000052." },
  { id: "share", c: "pump", n: "What's my % worth?", d: "Your share of supply and what it's worth.",
    f: [["tok", "Tokens you hold", 5000000], ["sup", "Total supply", 1000000000], ["mc", "Market cap ($)", 100000]],
    r: (v) => { const s = v.sup ? v.tok / v.sup : 0; return { rows: [["You hold", (s * 100).toFixed(3) + "% of supply"], ["Worth now", usd(s * v.mc)], ["Worth at $1M MC", usd(s * 1e6)], ["Worth at $10M MC", usd(s * 1e7)]] }; },
    x: "Holding 1% of a pump.fun coin is 10 million tokens. Remember you can only sell into the liquidity that's there, so big bags in small coins can't always cash out at the price on screen." },
  { id: "cfee", c: "dev", n: "Creator fee earnings", d: "What a coin's volume pays its creator.",
    f: [["vol", "24h volume ($)", 500000], ["fee", "Creator fee (%)", 0.3], ["sol", "SOL price ($)", 0, "sol"]],
    r: (v) => { const d = v.vol * v.fee / 100; return { rows: [["Per day", usd(d)], ["Per day in SOL", v.sol ? (d / v.sol).toFixed(2) + " SOL" : "—"], ["Per week at this volume", usd(d * 7)], ["Per month at this volume", usd(d * 30)]] }; },
    x: "Pump.fun pays creators a share of trading fees, and the rate changes with the coin's market cap. Check the coin's page on pump.fun for the rate that applies, then put it in here. Volume rarely stays high for long." },
  { id: "sol", c: "conv", n: "SOL ⇄ $ ⇄ £", d: "Live SOL price in dollars and pounds.",
    f: [["s", "SOL", 1], ["d", "Or dollars ($)", 0]],
    r: (v) => { if (!MKT.sol) return { rows: [["SOL price", "Loading…"]] }; const s = v.d ? v.d / MKT.sol : v.s; return { rows: [[v.d ? usd(v.d) + " is" : s + " SOL is", v.d ? s.toFixed(4) + " SOL" : usd(s * MKT.sol, 2)], ["In pounds", MKT.gbp ? "£" + (s * MKT.gbp).toLocaleString("en-GB", { maximumFractionDigits: 2 }) : "—"], ["1 SOL", usd(MKT.sol, 2) + (MKT.gbp ? " · £" + MKT.gbp.toFixed(2) : "")]] }; },
    x: "Live price from CoinGecko. Fill in SOL, or fill in dollars to see how much SOL that is." },
  { id: "chg", c: "conv", n: "Percent change", d: "How much did it move?",
    f: [["a", "From", 40000], ["b", "To", 180000]],
    r: (v) => { const c = v.a ? (v.b - v.a) / v.a * 100 : 0; return { rows: [["Change", pct(c, 1)], ["That's", v.a ? (v.b / v.a).toFixed(2) + "x" : "—"], ["To get back to the start it needs", v.b && v.b < v.a ? pct((v.a / v.b - 1) * 100, 0) : "—"]] }; },
    x: "Losses and gains aren't equal. A coin that drops 50% needs to go up 100% just to get back to where it was. A 90% drop needs a 900% pump." },
  { id: "days", c: "conv", n: "Time to target", d: "How long compounding really takes.",
    f: [["s", "Starting with ($)", 100], ["t", "Target ($)", 10000], ["d", "Gain per day (%)", 10]],
    r: (v) => { const n = v.s > 0 && v.t > v.s && v.d > 0 ? Math.log(v.t / v.s) / Math.log(1 + v.d / 100) : 0; return { rows: [["Days needed", n ? Math.ceil(n) + " days" : "—"], ["Without a single losing day", n ? "Yes, every day" : "—"]], v: v.d >= 5 ? ["warn", "Nobody makes " + v.d + "% every day. One bad day undoes several good ones. Be wary of anyone selling a plan like this."] : null }; },
    x: "Compounding looks magic on paper. In real trading you have losing days, so treat this as a best case." },
  { id: "addr", c: "safe", n: "Address check", d: "Catch address poisoning before you send.",
    f: [["a", "The right address (from somewhere you trust)", "", "t"], ["b", "The address you're about to send to", "", "t"]],
    r: (v) => { const A = String(v.a).trim(), B = String(v.b).trim(), ok = (s) => SOL_RE.test(s);
      if (!A && !B) return { rows: [], v: ["info", "Paste the address you trust in the first box and the one you're about to send to in the second."] };
      if (A && !B) return { rows: [["Format", ok(A) ? "Valid Solana address" : "Not a valid Solana address"]], v: ok(A) ? ["info", "Now paste the address you're about to send to."] : ["bad", "This isn't a Solana address. Check you copied all of it."] };
      if (!ok(A) || !ok(B)) return { rows: [], v: ["bad", "One of these isn't a valid Solana address. Check you copied all of it."] };
      if (A === B) return { rows: [["Match", "Exact match, every character"]], v: ["ok", "Same address. Safe to send, as long as the first one really is right."] };
      let i = 0; while (A[i] === B[i]) i++;
      if (A.slice(0, 4) === B.slice(0, 4) && A.slice(-4) === B.slice(-4)) return { rows: [["First difference", "Character " + (i + 1)]], v: ["bad", "Address poisoning. These start and end the same but the middle is different. This is a scam address. Don't send."] };
      return { rows: [["First difference", "Character " + (i + 1)]], v: ["warn", "These are two different addresses. Go back to where you got the right one and copy it again."] }; },
    x: "Scammers send you tiny amounts from addresses that start and end like ones you use, hoping you'll copy theirs from your history next time. Always copy from the original source, never from your transaction history." },
  { id: "link", c: "safe", n: "Link check", d: "Is this a real site or a lookalike?",
    f: [["u", "Paste the link", "", "t"]],
    r: (v) => linkCheck(String(v.u).trim()),
    x: "Fake sites copy real ones with tiny spelling changes, like phantorn.app or jup-airdrop.com, and ask you to connect your wallet. Bookmark the real sites and only use those. DegenKit only checks the address, not the page itself." },
  { id: "launch", c: "dev", n: "Launch checklist", d: "Everything to sort before you launch a coin.", custom: true,
    x: "Ticks are saved on this device, so you can come back to it. Reset it for your next launch." },
];
const LAUNCH = ["Name, ticker and X handle checked (no big coin already using them)", "Logo at least 1000×1000 and a 1500×500 banner", "X account made, with bio, PFP, banner and a pinned post", "Short, clear description and lore", "Website live, with the CA ready to add", "Telegram or community set up (optional)", "Dev buy decided, and how and when you'll sell it", "First posts written and ready to go", "DEX Screener profile ready to pay for at launch", "CA added to the website, X bio and pinned post", "Post the CA and share the chart"];
let tcat = "all", tcur = "pos";
const tvals = store.get("dk_tools", {});
function solFill(t) { (t.f || []).forEach(([k, , , ty]) => { if (ty === "sol" && MKT.sol && !num((tvals[t.id] || {})[k])) { tvals[t.id] = tvals[t.id] || {}; tvals[t.id][k] = MKT.sol.toFixed(2); } }); }
function tchips() {
  $("tchips").innerHTML = TCATS.map(([k, n]) => `<button class="chip ${k === tcat ? "on" : ""}" data-tc="${k}">${n}<small>${k === "all" ? TL.length : TL.filter((t) => t.c === k).length}</small></button>`).join("");
  document.querySelectorAll("[data-tc]").forEach((b) => b.onclick = () => { tcat = b.dataset.tc; tchips(); tgrid(); });
}
function tgrid() {
  $("tgrid").innerHTML = TL.filter((t) => tcat === "all" || t.c === tcat).map((t) => `<button class="tcard ${t.id === tcur ? "on" : ""}" data-t="${t.id}"><i style="background:${TCC[t.c]}"></i><b>${esc(t.n)}</b><span>${esc(t.d)}</span></button>`).join("");
  document.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => openTool(b.dataset.t, true));
}
function openTool(id, scroll) {
  const t = TL.find((x) => x.id === id); if (!t) return; tcur = id; tgrid(); solFill(t);
  $("tName").textContent = t.n; $("tDesc").textContent = t.d; $("tX").textContent = t.x; $("tTag").textContent = (TCATS.find((c) => c[0] === t.c) || [])[1]; $("tTag").style.background = TCC[t.c];
  if (t.custom) { launchList(); } else {
    const v = tvals[id] || {};
    $("tIn").innerHTML = t.f.map(([k, l, d, ty]) => `<div class="field ${ty === "t" ? "wide" : ""}"><label>${esc(l)}</label><input type="text" data-f="${k}" value="${esc(v[k] ?? d)}" ${ty === "t" ? 'spellcheck="false" autocomplete="off" placeholder="Paste here"' : 'inputmode="decimal"'}></div>`).join("") +
      (t.q || []).map(([l, k, opts]) => `<div class="qk wide"><span class="note">${l}:</span>${opts.map(([n, val]) => `<button class="bbtn sm" data-qf="${k}" data-qv="${val}">${n}</button>`).join("")}</div>`).join("");
    $("tIn").querySelectorAll("[data-f]").forEach((i) => i.addEventListener("input", () => { calc(); mission("tool"); }));
    $("tIn").querySelectorAll("[data-qf]").forEach((b) => b.onclick = () => { $("tIn").querySelector(`[data-f="${b.dataset.qf}"]`).value = b.dataset.qv; calc(); mission("tool"); });
    calc();
  }
  if (scroll) $("tPanel").scrollIntoView({ behavior: "smooth", block: innerWidth < 760 ? "start" : "nearest" });
}
function calc() {
  const t = TL.find((x) => x.id === tcur); if (!t || t.custom) return; const v = {}, raw = {};
  $("tIn").querySelectorAll("[data-f]").forEach((i) => { const ty = (t.f.find((f) => f[0] === i.dataset.f) || [])[3]; raw[i.dataset.f] = i.value; v[i.dataset.f] = ty === "t" ? i.value : num(i.value); });
  tvals[t.id] = raw; store.set("dk_tools", tvals);
  let r; try { r = t.r(v); } catch (e) { r = { rows: [["", "—"]] }; }
  $("tOut").innerHTML = r.rows.map(([l, val], i) => `<div class="kr ${i ? "" : "main"}"><span>${esc(l)}</span><b>${esc(val)}</b></div>`).join("") + (r.v ? `<div class="kv ${r.v[0]}">${esc(r.v[1])}</div>` : "");
}
function launchList() {
  const done = new Set(store.get("dk_launch", []));
  $("tIn").innerHTML = `<div class="ll wide">${LAUNCH.map((l, i) => `<label class="chk"><input type="checkbox" data-li="${i}" ${done.has(i) ? "checked" : ""}>${esc(l)}</label>`).join("")}</div><button class="bbtn sm" id="llReset">Reset for a new launch</button>`;
  const upd = () => { $("tOut").innerHTML = `<div class="kr main"><span>Ready</span><b>${done.size} of ${LAUNCH.length}</b></div>` + (done.size === LAUNCH.length ? `<div class="kv ok">All set. Good luck with the launch.</div>` : ""); };
  $("tIn").querySelectorAll("[data-li]").forEach((c) => c.onchange = () => { c.checked ? done.add(+c.dataset.li) : done.delete(+c.dataset.li); store.set("dk_launch", [...done]); upd(); mission("tool"); });
  $("llReset").onclick = () => { done.clear(); store.set("dk_launch", []); launchList(); };
  upd();
}
// link checker
const BRANDS = { phantom: "phantom.app", solflare: "solflare.com", pump: "pump.fun", pumpfun: "pump.fun", jup: "jup.ag", jupiter: "jup.ag", raydium: "raydium.io", dexscreener: "dexscreener.com", axiom: "axiom.trade", gmgn: "gmgn.ai", photon: "photon-sol.tinyastro.io", bullx: "bullx.io", birdeye: "birdeye.so", rugcheck: "rugcheck.xyz", bubblemaps: "bubblemaps.io", solscan: "solscan.io", backpack: "backpack.app", meteora: "meteora.ag", coinbase: "coinbase.com", moonpay: "moonpay.com", trojan: "trojanonsolana.com", bonkbot: "bonkbot.io", degenkit: "degenkit.site" };
const EXTRA_OK = ["phantom.com", "x.com", "twitter.com", "t.me", "telegram.org", "github.com", "degenkit.site", "coingecko.com", "solana.com"];
function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
function linkCheck(u) {
  if (!u) return { rows: [], v: ["info", "Paste any link someone sent you, or one from a search result."] };
  let url; try { url = new URL(/^[a-z]+:\/\//i.test(u) ? u : "https://" + u); } catch (e) { return { rows: [], v: ["bad", "That isn't a working link."] }; }
  const host = url.hostname.toLowerCase().replace(/^www\./, ""), rows = [["Site", host]];
  const official = new Set([...EXTRA_OK, ...Object.values(BRANDS), ...(window.DK_DIR || []).map((e) => { try { return new URL(e.u).hostname.replace(/^www\./, ""); } catch (x) { return ""; } })]);
  const isOff = [...official].some((d) => d && (host === d || host.endsWith("." + d)));
  if (/(^|\.)xn--/.test(host)) return { rows, v: ["bad", "This link uses lookalike characters (punycode) to copy a real name. Classic scam trick. Don't open it."] };
  if (isOff) { const b = Object.entries(BRANDS).find(([, d]) => host === d || host.endsWith("." + d)); return { rows, v: ["ok", "This is a known, real site" + (b ? " (" + b[1] + ")" : "") + ". Still only connect if you meant to go there."] }; }
  if (["bit.ly", "t.co", "tinyurl.com", "goo.gl", "cutt.ly", "rebrand.ly", "is.gd", "t.ly", "shorturl.at"].includes(host)) return { rows, v: ["warn", "This is a shortened link, so you can't see where it really goes. Don't connect a wallet to whatever it opens."] };
  const root = host.split(".").slice(0, -1).join(".");
  const toks = root.split(/[-.]/);
  for (const [k, d] of Object.entries(BRANDS)) { const dr = d.split(".")[0]; if (toks.includes(k) || (k.length > 3 && root.includes(k)) || (dr.length > 4 && lev(root.split(".").pop(), dr) <= 2)) return { rows: [...rows, ["Real site", d]], v: ["bad", "Looks like " + d + " but it isn't. This is very likely a scam. Never connect your wallet here."] }; }
  if (/(claim|airdrop|reward|giveaway|bonus|verify|migrat|connect|wallet-|restore|unlock)/.test(host + url.pathname)) rows.push(["Watch out", "Uses scam words like claim, airdrop or verify"]);
  if (url.protocol === "http:") rows.push(["Security", "Not using https"]);
  return { rows, v: [rows.length > 1 ? "warn" : "info", rows.length > 1 ? "Not a site we know, and it has warning signs. Be very careful." : "Not a site we know. That doesn't make it bad, but don't connect your wallet unless you're sure."] };
}
function kitPrefill(c) {
  if (!c || !c.mc) return; const mc = String(Math.round(c.mc));
  [["moon", "e"], ["pnl", "e"], ["tp", "e"], ["rr", "e"], ["mcp", "mc"], ["share", "mc"]].forEach(([id, k]) => { tvals[id] = Object.assign({}, tvals[id] || {}, { [k]: mc }); });
  if (c.vol) tvals.cfee = Object.assign({}, tvals.cfee || {}, { vol: String(Math.round(c.vol)) });
  tvals.pnl.x = String(Math.round(c.mc * 3)); tvals.moon.t = String(Math.max(1e6, Math.round(c.mc * 10)));
  if (tvals.rr) tvals.rr.s = String(Math.round(c.mc * .7)), tvals.rr.t = String(Math.round(c.mc * 3));
  openTool(tcur, false);
}

// ---------- Safety Check (RugCheck + DEX Screener, in plain English) ----------
async function loadRug(ca) {
  const el = $("rug"); el.classList.add("on"); el.innerHTML = `<div class="rh">Safety Check <span class="note" style="margin-left:6px">Checking…</span></div>`;
  let r = null; try { r = await getJSON("https://api.rugcheck.xyz/v1/tokens/" + ca + "/report"); } catch (e) { try { r = await getJSON("https://api.rugcheck.xyz/v1/tokens/" + ca + "/report/summary"); } catch (x) {} }
  if (coin?.ca !== ca) return;
  const L = []; const add = (s, t, val, x) => L.push({ s, t, val, x });
  if (r) {
    if (r.rugged) add("bad", "Marked as rugged", "Rugged", "RugCheck has flagged this coin as rugged. Stay away.");
    if ("mintAuthority" in r) r.mintAuthority ? add("bad", "Mint authority", "On", "Someone can still create new tokens and sell them, which dilutes everyone.") : add("ok", "Mint authority", "Off", "Nobody can create more tokens. The supply is fixed.");
    if ("freezeAuthority" in r) r.freezeAuthority ? add("bad", "Freeze authority", "On", "The dev could freeze your tokens so you can't sell (a honeypot).") : add("ok", "Freeze authority", "Off", "Nobody can freeze your tokens.");
    if (r.transferFee && r.transferFee.pct > 0) add("bad", "Transfer tax", r.transferFee.pct + "%", "A cut is taken every time the token moves, including when you sell.");
    if (Array.isArray(r.topHolders)) {
      const known = r.knownAccounts || {}, skip = (h) => ["AMM", "LOCKER"].includes((known[h.owner] || known[h.address] || {}).type);
      const hs = r.topHolders.filter((h) => !skip(h)), top10 = hs.slice(0, 10).reduce((s, h) => s + (h.pct || 0), 0), top1 = hs[0]?.pct || 0;
      add(top10 > 35 ? "bad" : top10 > 20 ? "warn" : "ok", "Top 10 holders", top10.toFixed(1) + "%", top10 > 35 ? "A few wallets own a big share. If they sell together the price crashes." : top10 > 20 ? "Fairly concentrated. Check Bubblemaps to see if they're linked." : "Supply is fairly spread out (not counting the pool).");
      if (top1 > 8) add(top1 > 15 ? "bad" : "warn", "Biggest single wallet", top1.toFixed(1) + "%", "One wallet holds a lot. Check if it's the dev or an insider.");
      const sup = r.token?.supply && r.token?.decimals != null ? r.token.supply / 10 ** r.token.decimals : 0;
      if (sup && r.creatorBalance != null) { const dp = r.creatorBalance / 10 ** (r.token.decimals || 0) / sup * 100; add(dp > 15 ? "bad" : dp > 5 ? "warn" : "ok", "Dev holds", dp.toFixed(1) + "%", dp > 5 ? "The dev still holds a lot and could sell it into your buys." : dp > 0 ? "The dev holds a small amount." : "The dev holds none now. They can't dump on you, but check the chart for an early sell."); }
    }
    if (r.graphInsidersDetected != null) add(r.graphInsidersDetected > 5 ? "bad" : r.graphInsidersDetected > 0 ? "warn" : "ok", "Insider wallets", r.graphInsidersDetected ? r.graphInsidersDetected + " found" : "None found", r.graphInsidersDetected ? "Linked wallets that look like they belong to the same person or group." : "RugCheck didn't find linked insider wallets.");
    if (r.totalHolders != null) add(r.totalHolders < 100 ? "warn" : "ok", "Holders", big(r.totalHolders), r.totalHolders < 100 ? "Very few holders. It's either brand new or nobody's buying." : "A decent number of people hold it.");
    const m = (r.markets || [])[0]; const lp = m?.lp?.lpLockedPct ?? r.lpLockedPct;
    if (m && /pump_fun$/.test(m.marketType || "") && !/amm/.test(m.marketType)) add("ok", "Liquidity", "On the curve", "Still on the pump.fun bonding curve, so there's no pool the dev can pull.");
    else if (lp != null) add(lp >= 90 ? "ok" : lp >= 50 ? "warn" : "bad", "LP locked", Math.round(lp) + "%", lp >= 90 ? "The pool's money can't be pulled out." : "Some of the pool could be pulled out, taking the money with it.");
  }
  if (coin) {
    if (coin.liq && coin.mc) { const lr = coin.liq / coin.mc * 100; add(lr < 5 ? "bad" : lr < 10 ? "warn" : "ok", "Liquidity vs market cap", lr.toFixed(0) + "%", lr < 5 ? "Very thin. Selling even a small bag would move the price a lot." : lr < 10 ? "A bit thin. Big sells will move the price." : "Healthy. There's enough in the pool to buy and sell."); }
    if (coin.created) { const h = (Date.now() - coin.created) / 36e5; if (h < 24) add(h < 1 ? "warn" : "info", "Age", h < 1 ? Math.max(1, Math.round(h * 60)) + " min" : Math.round(h) + " hours", h < 1 ? "Brand new. Most coins this young are gone within hours." : "Less than a day old. Still very early and very risky."); }
    if (coin.buys != null && coin.sells != null && coin.buys + coin.sells > 20) { const br = coin.buys / (coin.buys + coin.sells) * 100; add(br < 40 ? "warn" : "info", "Buys vs sells (24h)", big(coin.buys) + " / " + big(coin.sells), br < 40 ? "More people are selling than buying." : "More buying than selling today."); }
    if (!(coin.socials || []).length && !(coin.sites || []).length) add("warn", "Socials", "None listed", "No X, Telegram or website on DEX Screener. Harder to know who's behind it.");
  }
  if (r) { const sc = r.score_normalised ?? r.score; if (sc != null) add(sc <= 20 ? "ok" : sc <= 50 ? "warn" : "bad", "RugCheck score", sc + " / 100", "Lower is better. RugCheck's own risk score."); }
  if (!L.length) { el.innerHTML = `<div class="rh">Safety Check <a class="bbtn sm" style="margin-left:auto" href="https://rugcheck.xyz/tokens/${ca}" target="_blank" rel="noopener">Open RugCheck</a></div><div class="note">Couldn't get the checks right now. Open RugCheck and Bubblemaps directly.</div>`; return; }
  const nb = L.filter((x) => x.s === "bad").length, nw = L.filter((x) => x.s === "warn").length;
  const [vc, vt] = nb >= 2 ? ["bad", "Lots of red flags"] : nb || nw >= 3 ? ["warn", "Some things to watch"] : ["ok", "Nothing major flagged"];
  const IC = { ok: "✓", warn: "!", bad: "✕", info: "i" };
  el.innerHTML = `<div class="rh">Safety Check <span class="sc ${vc === "ok" ? "good" : vc === "warn" ? "mid" : "bad"}">${vt}</span><span class="note">${nb} red · ${nw} amber</span><a class="bbtn sm" style="margin-left:auto" href="https://rugcheck.xyz/tokens/${ca}" target="_blank" rel="noopener">Full RugCheck</a></div>
  <div class="sl">${L.map((x) => `<div class="si ${x.s}"><i>${IC[x.s]}</i><div><b>${esc(x.t)}</b><p>${esc(x.x)}</p></div><em>${esc(x.val)}</em></div>`).join("")}</div>
  <div class="note" style="margin-top:8px">A quick check, not a guarantee. Coins can still dump. Data: RugCheck and DEX Screener.</div>`;
}

// ---------- Academy ----------
const lessDone = new Set(store.get("dk_lessons", []));
function learnGrid() {
  $("lgrid").innerHTML = DK_LESSONS.map((l, i) => `<button class="lcard ${lessDone.has(l.id) ? "done" : ""}" data-l="${l.id}"><span class="n">${String(i + 1).padStart(2, "0")}</span><b>${esc(l.t)}</b><span class="m">${l.m} min · ${lessDone.has(l.id) ? "✓ Passed" : "Quiz"}</span></button>`).join("");
  $("navLes").textContent = lessDone.size + "/" + DK_LESSONS.length; $("lProg").textContent = lessDone.size + " of " + DK_LESSONS.length + " passed"; $("lBar").style.width = lessDone.size / DK_LESSONS.length * 100 + "%";
  document.querySelectorAll("[data-l]").forEach((b) => b.onclick = () => openLesson(b.dataset.l));
}
function openLesson(id) {
  const i = DK_LESSONS.findIndex((l) => l.id === id), l = DK_LESSONS[i]; if (!l) return;
  const [q, opts, ans, why] = l.q;
  $("lesBody").innerHTML = `<div class="note mono" style="letter-spacing:.12em">LESSON ${i + 1} OF ${DK_LESSONS.length} · ${l.m} MIN</div><h3>${esc(l.t)}</h3>${l.p.map((p) => `<p>${esc(p)}</p>`).join("")}
  <div class="quiz"><div class="note mono" style="letter-spacing:.12em">QUICK QUIZ</div><b>${esc(q)}</b>${opts.map((o, k) => `<button class="qo" data-k="${k}">${esc(o)}</button>`).join("")}<div class="qr" id="qr"></div></div>
  <div class="acts" style="margin-top:14px"><button class="bbtn sm" id="lesPrev" ${i ? "" : "disabled"}>← Previous</button><button class="bbtn sm acc" id="lesNext">${i < DK_LESSONS.length - 1 ? "Next lesson →" : "Done"}</button></div>`;
  $("lesBody").querySelectorAll(".qo").forEach((b) => b.onclick = () => {
    const k = +b.dataset.k, good = k === ans; $("lesBody").querySelectorAll(".qo").forEach((x, j) => { x.disabled = true; x.classList.toggle("right", j === ans); x.classList.toggle("wrong", j === k && !good); });
    $("qr").className = "qr " + (good ? "ok" : "bad"); $("qr").textContent = (good ? "Correct. " : "Not quite. ") + why;
    if (good && !lessDone.has(id)) { lessDone.add(id); store.set("dk_lessons", [...lessDone]); learnGrid(); mission("lesson"); }
    if (!good) setTimeout(() => $("lesBody").querySelectorAll(".qo").forEach((x) => { x.disabled = false; x.classList.remove("wrong", "right"); }), 2600);
  });
  $("lesPrev").onclick = () => openLesson(DK_LESSONS[i - 1].id);
  $("lesNext").onclick = () => i < DK_LESSONS.length - 1 ? openLesson(DK_LESSONS[i + 1].id) : $("lesModal").classList.remove("on");
  $("lesModal").classList.add("on"); $("lesModal").querySelector(".box").scrollTop = 0;
}
$("lesClose").onclick = () => $("lesModal").classList.remove("on");
$("lesModal").onclick = (e) => { if (e.target === $("lesModal")) $("lesModal").classList.remove("on"); };

// ---------- Glossary ----------
function words() {
  const q = $("gq").value.trim().toLowerCase(), list = DK_GLOSS.filter(([w, d]) => !q || (w + " " + d).toLowerCase().includes(q));
  $("gList").innerHTML = list.map(([w, d]) => `<div class="gw"><b>${esc(w)}</b><p>${esc(d)}</p></div>`).join("") || `<div class="empty">No match. Try another word.</div>`;
}
$("gq").addEventListener("input", () => { words(); if ($("gq").value.trim().length >= 2) mission("word"); });

// ---------- search everything ----------
function searchAll(q) {
  q = q.toLowerCase(); const res = [];
  TL.forEach((t) => (t.n + " " + t.d).toLowerCase().includes(q) && res.push(["Tool", t.n, () => { tcat = "all"; tchips(); openTool(t.id, true); }]));
  DK_LESSONS.forEach((l) => (l.t + " " + l.p.join(" ")).toLowerCase().includes(q) && res.push(["Lesson", l.t, () => openLesson(l.id)]));
  DK_GLOSS.forEach(([w, d]) => (w.toLowerCase().includes(q) || (q.length > 3 && d.toLowerCase().includes(q))) && res.push(["Word", w + " · " + d, () => { $("gq").value = w; words(); mission("word"); $("words").scrollIntoView({ behavior: "smooth" }); }]));
  (window.DK_DIR || []).forEach((e) => (e.n + " " + e.d).toLowerCase().includes(q) && res.push(["Site", e.n, () => window.open(e.u, "_blank", "noopener")]));
  return res.slice(0, 9);
}
let qres = [];
$("q").addEventListener("input", () => {
  const v = $("q").value.trim(); if (v.length < 2 || SOL_RE.test(v)) { $("qRes").classList.remove("on"); return; }
  qres = searchAll(v); $("qRes").innerHTML = qres.length ? qres.map(([k, n], i) => `<button data-qi="${i}"><span>${k}</span>${esc(n)}</button>`).join("") : `<div class="note" style="padding:10px">Nothing found. Paste a CA to check a coin.</div>`; $("qRes").classList.add("on");
  $("qRes").querySelectorAll("[data-qi]").forEach((b) => b.onmousedown = (e) => { e.preventDefault(); qres[+b.dataset.qi][2](); $("qRes").classList.remove("on"); $("q").blur(); closeMenu(); });
});
$("q").addEventListener("blur", () => setTimeout(() => $("qRes").classList.remove("on"), 150));

// ---------- market strip ----------
async function market() {
  try { const j = await getJSON("https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd,gbp"); MKT.sol = j.solana.usd; MKT.gbp = j.solana.gbp; }
  catch (e) { try { const d = await getJSON("https://api.dexscreener.com/tokens/v1/solana/So11111111111111111111111111111111111111112"); MKT.sol = +d[0].priceUsd; } catch (x) {} }
  let fg = ""; try { const f = await getJSON("https://api.alternative.me/fng/?limit=1"); const o = f.data[0]; fg = `<span>Fear &amp; Greed <b>${o.value}</b> ${esc(o.value_classification)}</span>`; } catch (e) {}
  if (MKT.sol) $("mkt").innerHTML = `<span>SOL <b>${usd(MKT.sol, 2)}</b>${MKT.gbp ? " · £" + MKT.gbp.toFixed(2) : ""}</span>` + fg;
  const t = TL.find((x) => x.id === tcur); if (t && (t.f || []).some((f) => f[3] === "sol") || tcur === "sol") openTool(tcur, false);
}

$("navTc").innerHTML = TCATS.slice(1).map(([c, n]) => `<a href="#tools" data-ntc="${c}"><span class="ico" style="background:${TCC[c]}"><svg><use href="#i-${c === "safe" ? "flag" : c === "conv" ? "glitch" : c === "dev" ? "plus" : c === "pump" ? "trend" : "card"}"/></svg></span>${n}<span class="ct">${TL.filter((t) => t.c === c).length}</span></a>`).join("");
document.querySelectorAll("[data-ntc]").forEach((a) => a.onclick = () => { tcat = a.dataset.ntc; tchips(); const f = TL.find((t) => t.c === tcat); if (f) openTool(f.id, false); closeMenu(); });
tchips(); tgrid(); openTool(tcur, false); learnGrid(); words(); market(); setInterval(() => !document.hidden && market(), 120000);
$("statTools").textContent = TL.length; $("statLes").textContent = DK_LESSONS.length; $("statWords").textContent = DK_GLOSS.length;
