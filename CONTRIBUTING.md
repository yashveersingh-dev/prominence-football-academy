# Contributing to the PFA Website Architecture

We welcome contributions from systems engineers and web architects who value zero-latency delivery, rigorous accessibility, and strict separation of concerns.

## Core Philosophy

1. **Zero Runtime Overhead:** We do not accept pull requests that introduce heavy JavaScript frameworks (React, Vue, Angular) into the client-side bundle. The frontend must remain purely static HTML and CSS unless progressive enhancement dictates otherwise.
2. **Semantic Precision:** All markup must strictly adhere to HTML5 semantic standards and WCAG accessibility protocols.
3. **Immutability:** Changes to production assets must be atomic and fully tested against the Vercel edge deployment configuration.

## Development Workflow

1. **Fork & Clone:**
   ```bash
   git clone https://github.com/yashveersingh-dev/prominence-football-academy.git
   cd prominence-football-academy
   ```
2. **Local Environment:** Serve `public_html` via any static server.
3. **Iterate:** Ensure all modifications remain confined to `public_html/` and respect existing CSS naming conventions.

## Pull Request Guidelines

- Ensure your changes load instantaneously.
- Validate your HTML structure via W3C validators.
- Clearly state the performance impact (or improvement) your PR introduces.
