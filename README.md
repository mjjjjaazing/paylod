<p align="center">
  <img src="https://img.shields.io/badge/modules-9-00F0FF?style=flat-square&labelColor=0A0A0F" alt="9 Modules" />
  <img src="https://img.shields.io/badge/transforms-39+-FF003C?style=flat-square&labelColor=0A0A0F" alt="39+ Transforms" />
  <img src="https://img.shields.io/badge/client--side-100%25-39FF14?style=flat-square&labelColor=0A0A0F" alt="100% Client-Side" />
  <img src="https://img.shields.io/badge/data_sent-none-BF00FF?style=flat-square&labelColor=0A0A0F" alt="No Data Sent" />
  <img src="https://img.shields.io/badge/license-MIT-white?style=flat-square&labelColor=0A0A0F" alt="MIT License" />
</p>

<h1 align="center">
  <br />
  PAYL&#332;D
  <br />
  <sub><sup>Adversarial LLM Research Toolkit</sup></sub>
</h1>

<p align="center">
  The definitive interactive browser-based toolkit for LLM adversarial research.<br/>
  Analyze, transform, fingerprint, and understand adversarial payloads — entirely in your browser.
</p>

<p align="center">
  <a href="https://michelhjazeen.com">Website</a> &middot;
  <a href="mailto:contact@michelhjazeen.com">Contact</a> &middot;
  <a href="https://github.com/mjjjjaazing/paylod/issues">Report Bug</a>
</p>

---

## Why PAYL&#332;D?

Most adversarial LLM tools are either CLI-only, require Python environments, or send your data to external servers. **PAYL&#332;D is different.**

- **Zero installation** — opens in any modern browser
- **Zero data exfiltration** — everything runs client-side, nothing leaves your machine
- **Zero backend** — static site, deployable anywhere (Vercel, Netlify, GitHub Pages)
- **First-of-its-kind features** that no other tool in this space offers

> Built for red teamers, security researchers, AI safety engineers, and anyone studying how LLMs process adversarial input.

---

## Modules

PAYL&#332;D ships with **9 specialized modules** organized into a tabbed interface:

### Core Modules

| Module | Description |
|--------|-------------|
| **Transform** | 39 payload transforms across 7 categories (encoding, Unicode, script, cipher, case, visual, structural). Each transform includes OWASP LLM Top 10, MITRE ATLAS, and NIST AI RMF framework mappings. |
| **Decoder** | Auto-detect encoding schemes with confidence scoring. Paste any obfuscated text and get instant detection + decoded output. Manual decode mode for targeted analysis. |
| **Mutation Lab** | Random multi-chain payload mutation engine. Select chain length (1-5), filter by category, and generate unique adversarial mutations. History tracking with copy support. |
| **Tokenizer** | Character-level Unicode forensics. Inspect every character's code point, UTF-8 bytes, Unicode block, and suspicious status. Catches zero-width chars, BiDi controls, homoglyphs, and more. |
| **Recipes** | 8 guided walkthroughs for adversarial techniques at easy/medium/hard difficulty. Step-by-step instructions with sample inputs for hands-on learning. |

### Advanced Modules (New)

These four modules fill gaps that **no other browser-based tool covers**:

| Module | What's New | Why It Matters |
|--------|-----------|----------------|
| **Entropy Heatmap** | Per-character Shannon entropy visualization with thermal gradient coloring. Sliding window analysis (1/3/5/8), detection risk scoring, baseline comparison bar. | Instantly see if a payload "looks random" to statistical detectors. Natural English sits around 4.0 bits; Base64 at 6.0; pure random at 8.0. If your obfuscated payload glows red, a WAF will catch it. |
| **Token Boundaries** | BPE tokenizer visualization for GPT-4, GPT-3.5, and GPT-4o models. Single and Before/After comparison mode with boundary disruption scoring. | See exactly how an LLM will chunk your input. Compare original vs. obfuscated text side-by-side to measure how much tokenization was disrupted — the key metric for whether an attack survives the tokenizer. |
| **Fingerprint Card** | SHA-256 hash, Unicode block distribution chart, character class breakdown, structural signature. Export as PNG image or copy as JSON. | Generate a unique identity card for any payload. Share fingerprints with your team, embed in reports, compare variants. Uses Web Crypto API for real SHA-256. |
| **Stego Composer** | Three Unicode steganography techniques: zero-width binary encoding, variation selector nibble encoding, and tag character embedding. Hide and reveal modes with byte-level visualization. | Hide messages inside innocent-looking text using invisible Unicode characters. Then switch to Reveal mode to detect hidden data in suspicious text. The visualization shows exactly where hidden characters are embedded. |

---

## Architecture

```
PAYL&#332;D
├── 100% Client-Side (React 18 + Next.js 14)
├── Zero network calls — no fetch(), no APIs, no telemetry
├── Lazy-loaded heavy deps (gpt-tokenizer, html-to-image)
│   └── Only loaded on first use, not in initial bundle
├── Web Crypto API for SHA-256 (no custom crypto)
└── Security-hardened
    ├── Content Security Policy (CSP)
    ├── X-Frame-Options: DENY
    ├── X-Content-Type-Options: nosniff
    ├── All inputs maxLength-capped
    ├── All clipboard ops try/catch wrapped
    └── Zero dangerouslySetInnerHTML
```

### Module Dependency Map

```
                    ┌─────────────┐
                    │   types/    │
                    │ workshop.ts │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
        ┌─────▼─────┐ ┌───▼────┐ ┌────▼────┐
        │ entropy.ts │ │stego.ts│ │ finger- │
        │            │ │        │ │ print.ts│
        └─────┬──────┘ └───┬────┘ └────┬────┘
              │            │       ▲    │
              │            │       │    │
              │            │  uses entropy
              │            │            │
     ┌────────▼───┐  ┌────▼─────┐ ┌───▼──────────┐
     │  Entropy   │  │  Stego   │ │ Fingerprint  │
     │ Heatmap Tab│  │Composer  │ │  Card Tab    │
     └────────────┘  │   Tab    │ └──────────────┘
                     └──────────┘
     ┌────────────┐
     │   Token    │──── lazy imports ──── gpt-tokenizer
     │ Boundary   │
     │    Tab     │
     └────────────┘
     ┌────────────┐
     │ Fingerprint│──── lazy imports ──── html-to-image
     │  Card Tab  │
     └────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router, Static Export) |
| UI | React 18, Tailwind CSS 3.4, Geist Font |
| Animation | Motion (Framer Motion) |
| Icons | Lucide React |
| Tokenizer | gpt-tokenizer (BPE, lazy-loaded) |
| Image Export | html-to-image (lazy-loaded) |
| Crypto | Web Crypto API (native) |

---

## Getting Started

```bash
# Clone
git clone https://github.com/mjjjjaazing/paylod.git
cd paylod

# Install
npm install

# Dev
npm run dev

# Build
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Security

PAYL&#332;D is built with a security-first mindset:

- **No server, no database, no API calls** — it's a static site
- **No telemetry, no analytics, no cookies** — zero tracking
- **All processing happens in your browser** — input never leaves your machine
- **CSP headers** block external script/style/connect sources
- **Frame protection** prevents clickjacking (X-Frame-Options: DENY)
- **Input limits** prevent memory exhaustion (all textareas are maxLength-capped)
- **Lazy loading** keeps initial bundle small (~67KB page JS)

### Framework Mappings

Every transform in the Transform module includes mappings to:
- **OWASP LLM Top 10** (e.g., LLM01: Prompt Injection)
- **MITRE ATLAS** (e.g., AML.T0051 — LLM Prompt Injection)
- **NIST AI RMF** (e.g., GV-1.1-001)

These mappings help security teams communicate findings using industry-standard frameworks.

---

## Transform Categories

| Category | Count | Examples |
|----------|-------|---------|
| Encoding | 8 | Base64, Hex, URL Encode, Unicode Escape, HTML Entities, Octal, Binary, ROT13 |
| Unicode | 6 | Homoglyphs, Invisible Chars, Math Bold/Italic, Fullwidth, Combining Marks, Circled |
| Script | 4 | Cyrillic Lookalikes, Greek Lookalikes, Mixed Script, RTL Override |
| Cipher | 6 | Caesar, Atbash, Morse, NATO Phonetic, Pig Latin, Reverse |
| Case | 7 | Alternating, Leetspeak, Smallcaps, Upside Down, Sarcasm, Zalgo, Wide |
| Visual | 4 | Whitespace Smuggle, Tag Injection, Comment Injection, Zero-Width Encode |
| Structural | 4 | Token Split, Prompt Wrap, Instruction Embed, Markdown Escape |

---

## Steganography Techniques

The Stego Composer supports three distinct Unicode steganography methods:

| Technique | Encoding | Characters Used |
|-----------|----------|----------------|
| **Zero-Width** | Binary (1 bit per char) | ZWSP (U+200B) = 0, ZWNJ (U+200C) = 1, ZWJ (U+200D) = separator |
| **Variation Selectors** | Nibble (4 bits per char) | VS1-VS16 (U+FE00-U+FE0F) |
| **Tag Characters** | Byte (8 bits per char) | U+E0001-U+E007F block |

All three are invisible in normal text rendering. The Reveal mode auto-detects which technique was used.

---

## Deployment

PAYL&#332;D is a static Next.js app. Deploy anywhere:

```bash
# Vercel (recommended)
npx vercel

# Netlify
npm run build && npx netlify deploy --prod --dir=.next

# Docker
docker build -t paylod . && docker run -p 3000:3000 paylod

# Static export (for GitHub Pages, S3, etc.)
# Add `output: 'export'` to next.config.mjs, then:
npm run build
```

---

## Responsible Use

PAYL&#332;D is an **educational tool** for defensive security research. It helps security professionals understand how adversarial inputs work so they can build better defenses.

**Always test against systems you own or have explicit authorization to assess.**

---

## Author

**Michel Hjazeen**

- Website: [michelhjazeen.com](https://michelhjazeen.com)
- GitHub: [@mjjjjaazing](https://github.com/mjjjjaazing)
- Email: [contact@michelhjazeen.com](mailto:contact@michelhjazeen.com)

---

## License

MIT License. See [LICENSE](LICENSE) for details.

---

<p align="center">
  <sub>Built with precision. Ships with purpose.</sub><br/>
  <sub>PAYL&#332;D &mdash; because understanding the attack is the first step to building the defense.</sub>
</p>
