---
name: payments-integration
description: "Implement and review payment gateway integrations: checkout or session creation, server-side amount and currency validation, idempotency, webhook signature verification, refunds, reconciliation and PCI scope. Works with any gateway (Stripe, Adyen, PayPal, Checkout.com, Paymob, Razorpay and others). Use for any task touching charges, refunds, saved payment methods or payment webhooks."
---
<!-- In-house skill (original). Gateway-agnostic. Always verify field names, endpoints and signature rules against the chosen provider's live docs before shipping. -->

# Payments integration

Server-side payment gateway integration. This is a money path, so correctness
and callback authenticity are non-negotiable. No gateway is assumed. Read the
chosen provider's official docs for exact endpoints and field names.

Examples of gateways: Stripe, Adyen, PayPal, Checkout.com, Paymob, Razorpay.

## Before you start

- Identify the gateway, the integration style (hosted page, embedded
  components, redirect, or server-to-server API) and the business flow
  (one-off charge, subscription, pre-authorisation, marketplace split).
- Find the order model in the project. Decide which state must exist before
  payment and which state follows it.
- Get keys from the provider dashboard. Keep test and live keys separate.

## Flow

1. **Create the order first.** Store an internal order with the amount,
   currency and a unique reference in a `pending` state.
2. **Create a checkout session or payment intent on the server.** Take the
   amount and currency from your own records, never from the client. Pass your
   order reference as metadata so you can match the payment later.
3. **Send the customer to the provider** (hosted page, redirect or embedded
   component). Card data goes to the provider, not to your servers.
4. **Customer returns to your site.** Show a pending or result page. Do not
   fulfil on the return URL alone.
5. **Webhook arrives.** Verify the signature, dedupe, re-check the payment
   status, then move the order to `paid` and run fulfilment.
6. **Handle every outcome:** success, failure, cancelled, pending, expired,
   partially paid, refunded, disputed.

## Source of truth: callbacks vs webhooks

- The browser redirect or client callback is a hint only. It can be forged,
  skipped or lost.
- The server-to-server webhook, confirmed by a status fetch from the provider
  API, is the source of truth.
- If a webhook is late or missing, a scheduled job should query the provider
  for orders stuck in `pending` and settle them.

## Server-side validation

- Validate amount and currency against your own order record. Compare in the
  smallest currency unit (minor units) as integers. Never use floats for money.
- Check the currency exponent per currency (for example 0, 2 or 3 decimals).
- Reject the payment, and flag the order, if the paid amount or currency
  differs from the order.
- Never trust prices, discounts or totals sent by the client.

## Webhook signature verification

- Verify every webhook before reading it. Use the provider's official SDK
  helper where one exists.
- Many providers sign with HMAC (SHA-256 or SHA-512). Some use a fixed,
  ordered list of fields concatenated, others sign the raw body. Follow the
  provider's rule exactly.
- Verify over the **raw request body** if the provider signs the body. JSON
  parsing first can break the signature.
- Compare signatures with a constant-time function.
- Check a timestamp or tolerance window if the provider supplies one, to block
  replays.
- Return `401` or `400` for a bad signature and do not process it.
- Keep the signing secret in server environment variables only.

## Idempotency and retries

- Webhooks are delivered at least once, possibly out of order. Dedupe on the
  provider event or transaction ID, stored with a unique index.
- Make fulfilment safe to run twice: no double shipment, double credit or
  double refund. Use a state machine and only allow valid transitions.
- Use an idempotency key on every create-charge and create-refund call so a
  retried request does not charge twice.
- Respond with `2xx` quickly. Queue slow work (emails, fulfilment) and
  acknowledge first, so provider timeouts do not cause duplicate deliveries.
- Retry outbound calls with exponential backoff and jitter on network errors
  and 5xx. Do not retry 4xx except 429.
- Handle out-of-order events by comparing state, not arrival order.

## Refunds and disputes

- Refund through the provider API from the server, with an idempotency key.
- Support full and partial refunds. Track refunded totals so they never exceed
  the captured amount.
- Update your order state from the refund webhook, not only from your API
  call, since refunds can also start in the provider dashboard.
- Listen for dispute or chargeback events and flag the order for review.

## Reconciliation

- Run a scheduled job that compares provider settlements or transaction lists
  with your orders. Report missing, duplicate and mismatched amounts.
- Store the provider transaction ID, status history and raw event payload
  (without card data) on each payment record.
- Log every state transition with order ID, provider ID and reason.

## PCI scope

- Never store, log or transmit full card numbers, CVV or magnetic stripe data.
- Use hosted pages, redirects or provider-hosted fields so card data never
  touches your servers. This keeps you at the lowest PCI scope.
- Store only the provider token, the last four digits and the brand, if needed.
- Scrub logs and error reports for card data and secrets.
- See the `pci-compliance` skill for detail.

## Test vs live

- Use separate keys, webhook endpoints and signing secrets for test and live.
- Load keys from environment variables (for example `<your-secret-key>` in a
  secret store). Fail at startup if a live key is used in a non-production
  environment, or a test key in production.
- Test with the provider's published test cards and sandbox simulators.
  Cover success, decline, 3-D Secure challenge, timeout, expiry and refund.
- Test the failure path where payment succeeds but the downstream step (such
  as fulfilment or provisioning) fails. Decide whether to retry, compensate or
  refund, and write the rule down.

## Vendor notes

Short reminders only. Verify against the live docs.

- **Stripe:** use the official library to verify the `Stripe-Signature` header
  on the raw body. Use idempotency keys on POST requests.
- **Adyen:** verify the HMAC on each notification item and respond with the
  documented acknowledgement, or Adyen will keep retrying.
- **PayPal:** verify webhooks through the verify-signature API or the SDK.
- **Checkout.com:** verify the signature header on the raw body.
- **Razorpay:** verify the HMAC-SHA256 signature of the raw webhook body and
  of the checkout response with your key secret.
- **Paymob:** callbacks are signed with HMAC-SHA512 over an ordered list of
  transaction fields. Use the documented field order and verify before trust.

## Checklist

- [ ] Order is created server-side before payment, with amount and currency
- [ ] Amount and currency re-validated against the order on settlement
- [ ] Webhook signature verified on the raw body, constant-time compare
- [ ] Webhook is the source of truth; return URL is not trusted
- [ ] Dedupe by event or transaction ID; fulfilment is idempotent
- [ ] Idempotency keys on charge and refund calls
- [ ] Fast `2xx` response; slow work queued
- [ ] Refund and dispute paths handled
- [ ] Reconciliation job for stuck or mismatched payments
- [ ] No card data stored or logged
- [ ] Test and live keys separated; sandbox tests pass
- [ ] Paid-but-downstream-failed path defined and tested
