---
name: supplier-api-integration
description: "Integrate third-party supplier and partner APIs safely: search, availability, pricing, booking and cancellation flows, rate limits, timeouts, retries with idempotency keys, caching, mapping supplier models to your own, sandbox versus production, contract tests and error mapping. Domain examples include travel and hotels (LiteAPI, Amadeus, Duffel), shipping, inventory and insurance quotes. Use for any task that calls an external supplier API."
---
<!-- In-house skill (original). Domain-agnostic. Verify endpoints, auth and field names against the supplier's live docs before shipping. -->

# Supplier API integration

Call an external supplier or partner API for inventory, quotes or orders.
Suppliers are outside your control, so assume slow responses, changing data,
retries and downtime.

Example domains:
- Travel and hotels: LiteAPI, Amadeus, Duffel.
- Shipping: rate quotes, labels and tracking.
- Inventory and fulfilment: stock levels, purchase orders.
- Insurance or finance: quotes and policy issue.

## Before you start

- Read the supplier docs for auth, base URLs, rate limits, error codes and
  the order of calls.
- Draw the flow: search, availability, price, hold or prebook, book, confirm,
  cancel. Not every supplier has every step.
- Get sandbox credentials. Keep production keys separate and server-side.

## Typical flow

1. **Search or list** items matching the user's criteria.
2. **Check availability and live price** for the chosen item. Search results
   are often cached and can be stale.
3. **Hold or prebook** if the supplier offers it. Keep the returned token or
   ID and its expiry.
4. **Re-validate price, currency, terms and cancellation policy** just before
   committing. If anything changed, show the user and get a new confirmation.
5. **Book or order** with an idempotency key.
6. **Confirm** by reading the final status from the supplier, and store its
   reference.
7. **Cancel or amend** through the supplier API, honouring its policy and
   deadlines.

If you take payment, charge only after the supplier step that your business
rules require. Define and test what happens when one succeeds and the other
fails (see the `payments-integration` skill).

## Isolate the supplier behind an adapter

- Put all supplier calls in one module with a small interface owned by you,
  such as `search`, `quote`, `book`, `cancel`.
- Map supplier request and response models to your own domain types at the
  edge. Do not leak supplier field names into the rest of the code.
- Keep the raw supplier payload for debugging, without secrets.
- This lets you add a second supplier or swap one without a rewrite.

## Timeouts, retries and idempotency

- Set a connect and total timeout on every call. Use shorter timeouts for
  search and longer for booking.
- Retry only safe calls. Retry reads, and retry writes only when you send an
  idempotency key or can look up the result first.
- Use exponential backoff with jitter. Cap attempts. Honour `429` and
  `Retry-After`.
- Generate the idempotency key from your own order ID so a retry reuses it.
- If a booking call times out, do not assume failure. Look up the order by
  your reference before retrying, to avoid duplicate bookings.
- Use a circuit breaker or fast failure when the supplier is down.

## Rate limits and parallelism

- Know the supplier's limits per key and per endpoint. Add a client-side
  limiter or queue.
- Run independent calls in parallel, within the limit. Do not call
  sequentially by accident.
- Do not fan out one user search into hundreds of supplier calls.

## Caching

- Cache slow, stable data (static content, location lists, product catalogue)
  with a clear TTL.
- Cache search results briefly, if the supplier allows it. Never cache a
  final price or availability for booking.
- Key caches by every parameter that changes the result (dates, currency,
  party size, locale).
- Document invalidation and TTLs in the task summary.

## Error mapping

- Map supplier errors to typed errors of your own, for example
  `SupplierUnavailable`, `PriceChanged`, `SoldOut`, `InvalidRequest`,
  `RateLimited`, `AuthFailed`.
- Separate retryable errors (timeout, 5xx, 429) from final ones (validation,
  sold out).
- Show the user a clear, safe message. Log the supplier code and request ID.
- Never swallow errors silently. Alert on spikes of supplier failures.

## Sandbox vs production

- Use sandbox credentials and URLs in development, tests and previews.
- Select the environment from configuration. Never hard-code keys or base URLs.
- Be aware that sandbox data and behaviour may differ from production. Plan a
  smoke test in production with a low-risk order.
- Keep keys in server environment variables, and never expose them to the
  client.

## Testing

- Record real sandbox responses as fixtures. Replay them in unit tests.
- Write contract tests that check your adapter against the supplier's schema
  or OpenAPI file, so a supplier change is caught early.
- Test the unhappy paths: timeout, 429, 5xx, sold out, price changed,
  partial failure, duplicate booking.
- Run a small live check on a schedule if the supplier has a stable sandbox.

## Checklist

- [ ] Flow documented, including hold expiry and cancellation rules
- [ ] Adapter hides supplier models behind your own types
- [ ] Timeouts, bounded retries and backoff set
- [ ] Idempotency key on every write; timeout lookup before retry
- [ ] Rate limits respected; independent calls parallelised
- [ ] Price and terms re-validated before booking
- [ ] Cache TTLs and keys documented; final price never cached
- [ ] Typed error mapping; alert path for failures
- [ ] Sandbox and production config separated; secrets server-side
- [ ] Fixtures and contract tests in place
