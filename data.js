// The trench directory. Written fresh for DegenKit. Last checked Dec 2026.
window.DK_CATS = [
  ["launch", "Launchpads"], ["terminal", "Terminals"], ["bot", "Telegram bots"], ["screener", "Screeners"],
  ["safety", "Rug & safety"], ["tracker", "Wallet trackers"], ["wallet", "Wallets"], ["swap", "Swaps"],
  ["onramp", "Buy SOL"], ["explorer", "Explorers"], ["x", "X tools"], ["tax", "Tax & PnL"],
];
window.DK_DIR = [
  // launchpads
  { c: "launch", n: "pump.fun", u: "https://pump.fun", d: "The biggest Solana launchpad. Anyone can launch a coin in seconds; it trades on a bonding curve until it graduates.", t: ["Beginner", "Mobile app"] },
  { c: "launch", n: "Bonk.fun", u: "https://bonk.fun", d: "Launchpad backed by the BONK community. Coins launch and trade on Raydium.", t: ["Beginner"] },
  { c: "launch", n: "Bags", u: "https://bags.fm", d: "Launch a coin and share its trading fees with creators or anyone you choose.", t: ["Fee sharing"] },
  { c: "launch", n: "Moonshot", u: "https://moonshot.com", d: "App for buying and launching memecoins, with card and Apple Pay deposits.", t: ["Beginner", "Mobile app"] },
  // terminals
  { c: "terminal", n: "Axiom", u: "https://axiom.trade", d: "Popular trading terminal: new-pair feed, fast buys, wallet tracking and more.", t: ["Pro", "Desktop"] },
  { c: "terminal", n: "GMGN", u: "https://gmgn.ai", d: "Terminal and data site: smart-money wallets, new pairs, holder breakdowns.", t: ["Pro", "Mobile app"] },
  { c: "terminal", n: "Photon", u: "https://photon-sol.tinyastro.io", d: "Fast trading terminal for sniping new pairs and quick swaps.", t: ["Pro", "Desktop"] },
  { c: "terminal", n: "BullX NEO", u: "https://neo.bullx.io", d: "Multi-chain trading terminal with new-pair and trending views.", t: ["Pro"] },
  { c: "terminal", n: "Padre", u: "https://trade.padre.gg", d: "Trading terminal built for speed, with charts, new launches and wallet tools.", t: ["Pro", "Desktop"] },
  // bots
  { c: "bot", n: "Trojan", u: "https://trojan.com", d: "Telegram trading bot for buying and selling Solana tokens from chat.", t: ["Telegram"] },
  { c: "bot", n: "BONKbot", u: "https://bonkbot.io", d: "Simple Telegram bot for fast Solana swaps.", t: ["Telegram", "Beginner"] },
  { c: "bot", n: "Maestro", u: "https://www.maestrobots.com", d: "Long-running multi-chain Telegram trading bot.", t: ["Telegram"] },
  { c: "bot", n: "Banana Gun", u: "https://bananagun.io", d: "Telegram sniping bot for new launches across chains.", t: ["Telegram", "Pro"] },
  // screeners
  { c: "screener", n: "DEX Screener", u: "https://dexscreener.com", d: "The standard for live charts, new pairs and trending coins on every chain.", t: ["Beginner", "Mobile app"] },
  { c: "screener", n: "DEXTools", u: "https://www.dextools.io", d: "Charts and pair explorer with its own token score.", t: [] },
  { c: "screener", n: "Birdeye", u: "https://birdeye.so", d: "Solana-first charts, token stats and wallet analytics.", t: [] },
  { c: "screener", n: "GeckoTerminal", u: "https://www.geckoterminal.com", d: "On-chain charts and trending pools from the CoinGecko team.", t: ["Beginner"] },
  { c: "screener", n: "TradingView", u: "https://www.tradingview.com", d: "The charting tool everyone else copies. Best for bigger coins.", t: [] },
  // safety
  { c: "safety", n: "RugCheck", u: "https://rugcheck.xyz", d: "Paste a CA to check mint and freeze authority, LP, top holders and risk flags.", t: ["Must use", "Beginner"] },
  { c: "safety", n: "Bubblemaps", u: "https://bubblemaps.io", d: "See holders as bubbles and spot clusters of linked wallets.", t: ["Must use"] },
  { c: "safety", n: "SolSniffer", u: "https://solsniffer.com", d: "Automated Solana token audit with a safety score.", t: [] },
  // trackers
  { c: "tracker", n: "Cielo", u: "https://app.cielo.finance", d: "Track wallets and get alerts when they buy or sell.", t: ["Alerts"] },
  { c: "tracker", n: "Kolscan", u: "https://kolscan.io", d: "Leaderboard of KOL wallets and their PnL.", t: [] },
  // wallets
  { c: "wallet", n: "Phantom", u: "https://phantom.com", d: "The most used Solana wallet. App and browser extension, with built-in swaps.", t: ["Beginner", "Mobile app"] },
  { c: "wallet", n: "Solflare", u: "https://solflare.com", d: "Solana wallet with app, extension and hardware wallet support.", t: ["Mobile app"] },
  { c: "wallet", n: "Backpack", u: "https://backpack.app", d: "Wallet and exchange from the Mad Lads team.", t: ["Mobile app"] },
  // swaps
  { c: "swap", n: "Jupiter", u: "https://jup.ag", d: "Solana's main swap aggregator. Finds the best route for any token.", t: ["Beginner"] },
  { c: "swap", n: "Raydium", u: "https://raydium.io", d: "Big Solana DEX where many coins trade after launch.", t: [] },
  // onramp
  { c: "onramp", n: "Coinbase", u: "https://www.coinbase.com", d: "Buy SOL with your bank or card, then send it to your wallet.", t: ["Beginner"] },
  { c: "onramp", n: "MoonPay", u: "https://www.moonpay.com", d: "Buy SOL with card, Apple Pay or Google Pay, often built into wallets.", t: ["Beginner"] },
  // explorers
  { c: "explorer", n: "Solscan", u: "https://solscan.io", d: "Look up any wallet, token or transaction on Solana.", t: [] },
  { c: "explorer", n: "Solana Explorer", u: "https://explorer.solana.com", d: "The official Solana block explorer.", t: [] },
  // x
  { c: "x", n: "TweetScout", u: "https://tweetscout.io", d: "Score X accounts and see which known accounts follow them. Spot fake hype.", t: [] },
  // tax
  { c: "tax", n: "Koinly", u: "https://koinly.io", d: "Crypto tax reports that read your Solana wallets.", t: [] },
  { c: "tax", n: "Awaken", u: "https://awaken.tax", d: "Crypto tax tool built with Solana and memecoin trading in mind.", t: [] },
];
