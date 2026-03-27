const fs = require('fs');
const path = require('path');

const DEFAULT_BROWSERS = [
  "Google", "Chrome", "Firefox", "Edge", "Opera", "Safari", "Android",
  "Yandex Browser", "Samsung Internet", "Opera Mobile", "Mobile Safari",
  "Firefox Mobile", "Firefox iOS", "Chrome Mobile", "Chrome Mobile iOS",
  "Mobile Safari UI/WKWebView", "Edge Mobile", "DuckDuckGo Mobile",
  "MiuiBrowser", "Whale", "Twitter", "Facebook", "Amazon Silk"
];

const DEFAULT_OS = [
  "Windows", "Linux", "Ubuntu", "Chrome OS", "Mac OS X", "Android", "iOS"
];

const DEFAULT_PLATFORMS = ["desktop", "mobile", "tablet"];

// Fallback UA from Python library
const FALLBACK_UA = {
  "useragent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36 Edg/122.0.0.0",
  "percent": 100.0,
  "type": "desktop",
  "device_brand": null,
  "browser": "Edge",
  "browser_version": "122.0.0.0",
  "browser_version_major_minor": 122.0,
  "os": "win32",
  "os_version": "10",
  "platform": "Win32"
};

// Load data synchronously so the module is ready immediately upon require()
let browserData = [];
try {
  const dataPath = path.join(__dirname, 'data', 'browsers.jsonl');
  const fileContent = fs.readFileSync(dataPath, 'utf8');
  // Trim and split by newline, parsing each valid JSON line
  browserData = fileContent
    .trim()
    .split('\n')
    // Filter out empty lines
    .filter(Boolean)
    // Map to objects
    .map(line => JSON.parse(line));
} catch (err) {
  console.warn("faky-useragent: failed to load JSONL data, using empty data array.");
}

class UserAgent {
  constructor(options = {}) {
    this.browsers = options.browsers ? (Array.isArray(options.browsers) ? options.browsers : [options.browsers]) : DEFAULT_BROWSERS;
    this.os = options.os ? (Array.isArray(options.os) ? options.os : [options.os]) : DEFAULT_OS;
    this.platforms = options.platforms ? (Array.isArray(options.platforms) ? options.platforms : [options.platforms]) : DEFAULT_PLATFORMS;
    this.minVersion = options.minVersion !== undefined ? parseFloat(options.minVersion) : 0.0;
    this.minPercentage = options.minPercentage !== undefined ? parseFloat(options.minPercentage) : 0.0;
    this.fallback = options.fallback || FALLBACK_UA;
  }

  getBrowser(browsersFilter) {
    let filtered = browserData.filter(x => 
      this.browsers.includes(x.browser) &&
      this.os.includes(x.os) &&
      this.platforms.includes(x.type) &&
      x.browser_version_major_minor >= this.minVersion &&
      x.percent >= this.minPercentage
    );

    if (browsersFilter && browsersFilter !== "random") {
      let bFilter = Array.isArray(browsersFilter) ? browsersFilter : [browsersFilter];
      filtered = filtered.filter(x => bFilter.includes(x.browser));
    }

    if (filtered.length === 0) return this.fallback;
    return filtered[Math.floor(Math.random() * filtered.length)];
  }

  // --- String Properties ---
  get random() { return this.getBrowser("random").useragent; }
  get chrome() { return this.getBrowser(["Chrome", "Chrome Mobile", "Chrome Mobile iOS"]).useragent; }
  get googlechrome() { return this.chrome; }
  get firefox() { return this.getBrowser(["Firefox", "Firefox Mobile", "Firefox iOS"]).useragent; }
  get ff() { return this.firefox; }
  get safari() { return this.getBrowser(["Safari", "Mobile Safari"]).useragent; }
  get opera() { return this.getBrowser(["Opera", "Opera Mobile"]).useragent; }
  get edge() { return this.getBrowser(["Edge", "Edge Mobile"]).useragent; }
  get google() { return this.getBrowser(["Google"]).useragent; }

  // Generic lookup (e.g., ua.get('Samsung Internet'))
  get(browserName) { return this.getBrowser([browserName]).useragent; }

  // --- Full Metadata Object Properties ---
  get getRandom() { return this.getBrowser("random"); }
  get getChrome() { return this.getBrowser(["Chrome", "Chrome Mobile", "Chrome Mobile iOS"]); }
  get getFirefox() { return this.getBrowser(["Firefox", "Firefox Mobile", "Firefox iOS"]); }
  get getSafari() { return this.getBrowser(["Safari", "Mobile Safari"]); }
  get getOpera() { return this.getBrowser(["Opera", "Opera Mobile"]); }
  get getEdge() { return this.getBrowser(["Edge", "Edge Mobile"]); }
  get getGoogle() { return this.getBrowser(["Google"]); }
}

module.exports = UserAgent;
