# Prominence Football Academy

> Engineered by **Yashveer Singh** — Founder of Yashveer Labs  
> [https://github.com/yashveersingh-dev](https://github.com/yashveersingh-dev)

A highly optimized, production-grade web presence for Prominence Football Academy (PFA).

Designed for maximum performance, accessibility, and zero-latency content delivery. This repository reflects a systems-engineering approach to front-end architecture, prioritizing determinism, maintainability, and rapid edge deployment over ephemeral web trends.

---

## Why This Project Exists

Modern web development frequently suffers from over-engineering—shipping megabytes of JavaScript for static content, leading to degraded mobile performance and brittle dependencies. 

The Prominence Football Academy required a digital footprint that is instantly accessible across all devices and network conditions. This project was built to deliver a lightning-fast, statically served application that maximizes SEO, ensures perfect uptime, and completely eliminates runtime overhead.

---

## Features

- **Zero Runtime Overhead:** Fully static HTML/CSS pipeline guaranteeing instantaneous Time-to-Interactive (TTI).
- **Edge Deployment:** Configured for Vercel edge networks, ensuring global CDN distribution with sub-millisecond TTFB (Time to First Byte).
- **Semantic Architecture:** Rigorous adherence to semantic HTML5 and accessibility (a11y) standards.
- **Deterministic SEO:** Pre-rendered metadata, strictly governed sitemaps (`sitemap.xml`), and optimized `robots.txt` for search crawler deterministic indexing.
- **Resilient Asset Delivery:** Fully optimized visual assets serving the optimal resolution and format to client viewports.

---

## Architecture

The system is decoupled into two deterministic layers:

1. **`public_html/` (The Presentation Layer)**
   - The finalized, compiled static output. This directory acts as the web root, mapping strictly to edge routing rules. Contains `index.html`, `404.html`, `sitemap.xml`, and the `assets/` subdirectory.
2. **`build-tools/` (The Engineering Layer)**
   - Internal utilities, QA scripts, and automation layers for asset optimization and deployment integrity.

```text
pfa-website/
├── build-tools/        # Build automation and QA scripts
├── public_html/        # Production web root (HTML, CSS, compiled assets)
│   ├── assets/         # Optimized runtime images and stylesheets
│   ├── index.html      # Primary entry point
│   ├── sitemap.xml     # Search engine topology
│   └── robots.txt      # Crawler directives
├── .vercel/            # Edge network configuration
└── _design_assets/     # High-resolution source design artifacts
```

---

## Tech Stack

| Component | Technology |
|---|---|
| **Core** | HTML5, Vanilla CSS3 |
| **Optimization** | Minimal JavaScript (progressive enhancement only) |
| **Hosting & CI/CD** | Vercel Edge Network |
| **Analytics/SEO** | Native semantic tags, deterministic XML sitemaps |

---

## Installation

Because the architecture is strictly static, installation requires zero local services or build steps for serving the core site.

```bash
# Clone the repository
git clone https://github.com/yashveersingh-dev/prominence-football-academy.git
cd prominence-football-academy

# Serve the application locally (using any static server)
npx serve public_html
```

---

## Usage & Deployment

### Local Development
To iterate on the front-end, simply edit the files within `public_html/`. Any local HTTP server will reflect changes immediately.

```bash
cd public_html
python -m http.server 8000
```

### Production Deployment
The repository is bound to Vercel via `vercel.json`. Commits pushed to the `main` branch trigger an immutable, atomic deployment to the edge network automatically.

```bash
# Manual deployment trigger via Vercel CLI
vercel --prod
```

---

## Future Roadmap

- [ ] **Content Automation Pipeline:** Implement a headless CMS integration that triggers static site regeneration (SSR/SSG) without polluting the client payload.
- [ ] **Asset Compression Pipeline:** Integrate WebP/AVIF auto-conversion into the pre-commit hooks for further payload reduction.
- [ ] **Advanced Edge Routing:** Implement geolocation-based Vercel edge middleware to route users to localized academy contact numbers automatically.

---

## Author

**Yashveer Singh**  
Founder of Yashveer Labs  
[https://github.com/yashveersingh-dev](https://github.com/yashveersingh-dev)

---

## Credits

- Engineered and architected by **Yashveer Labs**.
- Developed in exclusive partnership with **Prominence Football Academy**.

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.