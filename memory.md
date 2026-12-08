# Deep Dive Memory — Novella Kenya / TheChrismassFrost Mobile Audit

## Environment & Tooling
- Dev server: Running on `http://localhost:3003` (port 3002 was in use).
- Unit tests (`npm test -- --run`): 4/4 passing (`demoRepository.test.ts`).
- TypeScript (`npm run lint`): 0 errors.
- Browser tooling: Chrome DevTools MCP failed (`DevToolsActivePort` not found); no `google-chrome`, `chromium`, or `playwright` binary in PATH. Live visual screenshots are blocked and explicitly disclosed.

## Customer Routes (`/src/App.tsx`)
- `/` (`HomePage`), `/shop` (`ShopPage`), `/product/:slug` (`ProductPage`), `/wishlist` (`WishlistPage`), `/cart` (`CartPage`), `/checkout` (`CheckoutPage`), `/track` & `/track/:orderNumber` (`TrackOrderPage`), `/account` (`AccountPage`), `/support` (`SupportPage`), `*` (`NotFoundPage`).

## Key Findings Summary
- **Header & 320px**: `THECHRISMASSFROST` wordmark (`text-[17px] tracking-[0.14em] whitespace-nowrap`) + 4 utility buttons (`min-w-11` = 176px) exceeds 288px inner width at 320px, forcing wrapping.
- **Hamburger Drawer**: Missing focus trap; close button is `w-9 h-9` (36x36px < 44px); Footer links lack `min-h-11` touch targets.
- **Shop & Filters**: `selectedCats` (multi-select), `inStockOnly`, and `sortBy` are local `useState` only — lost on product navigation + Back. Mobile filter button lacks `aria-expanded` and active count badge; active filter bar is plain text, not dismissible chips; inputs use `text-xs` (12px) triggering iOS Safari auto-zoom.
- **HomePage**: Hero primary CTA "Shop the Christmas Edit" links to `/shop?category=Electronics&view=deals`. Newsletter silently returns on empty input.
- **ProductPage**: Sticky mobile CTA bar not implemented; single image only (no gallery/zoom).
- **CartPage**: Remove item button is `p-1.5` (~28x28px < 44px).
- **CheckoutPage / Payment**: M-Pesa is manual paybill/till code entry (`mpesa_manual`) + COD (`cod`), not live STK Push. Unit tests verify Kenyan phone normalization and that orders are never marked paid on submission.
