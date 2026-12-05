# TheChrismassFrost — Storefront Compatibility Snapshot

The root frontend (`../src`) is the canonical storefront and homepage source. This standalone Vite package is retained as a compatibility snapshot; keep corresponding customer-facing changes aligned with the root app and do not develop a separate homepage experience here.

For the product, backend, and integration documentation, see [`../README.md`](../README.md). To run this snapshot for compatibility checks:

```bash
npm install
npm run dev
npm run lint
npm run test
npm run build
```
