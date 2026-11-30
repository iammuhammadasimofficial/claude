---
name: marketing-automation-integration
description: "Implement and review marketing automation and customer messaging integrations: user identity and profile sync, event tracking schemas and naming, consent and opt-out, transactional versus campaign messages, server versus client SDKs, batching, retries and PII minimisation. Works with any platform (Braze, Customer.io, Iterable, HubSpot, Klaviyo, WebEngage, Segment and others). Use when adding or changing tracked events, user attributes or triggered messages."
---
<!-- In-house skill (original). Platform-agnostic. Verify endpoints, rate limits and payload shapes against the chosen platform's live docs before shipping. -->

# Marketing automation integration

Send user profiles and events to a marketing or messaging platform so the
marketing team can build journeys and campaigns. No platform is assumed.

Examples: Braze, Customer.io, Iterable, HubSpot, Klaviyo, WebEngage, Segment.

## Before you start

- Identify the platform and which channels it drives (email, push, SMS,
  in-app, WhatsApp).
- Ask who owns the event list. Marketing usually depends on exact event names
  and attributes, so changes need to be agreed and listed.
- Find the existing analytics or tracking layer in the project and reuse it.
  Do not add a second one without a reason.

## Identity and profile sync

- Pick one stable user ID (your own database ID, not an email) as the primary
  key in the platform.
- Identify the user on sign-up and login. Merge anonymous activity into the
  known profile if the platform supports aliasing.
- Sync only attributes marketing needs, such as plan, country, language,
  signup date and consent flags.
- Make profile updates idempotent: send the full current value, not deltas
  that break on retry.
- Handle account deletion: remove or anonymise the profile on request.

## Event tracking schema

- Keep a written event catalogue: event name, when it fires, attributes with
  types, and the owner.
- Use one naming style, for example `object_action` in snake_case, such as
  `order_completed` or `checkout_started`. Do not rename live events casually.
- Use stable attribute names and types. Send ISO 8601 timestamps and
  amounts as numbers with a separate currency field.
- Add an event ID or dedupe key where the platform supports it.
- Fire events from the place where the fact becomes true. Business events
  (payment confirmed, order shipped) belong on the server.
- List every new or changed event and attribute in the task summary.

## Consent and opt-out

- Store consent per channel and purpose (marketing email, SMS, push) with a
  timestamp and source.
- Respect opt-outs before sending. Sync unsubscribe and consent changes in
  both directions between your system and the platform.
- Do not send marketing messages to users without consent. Follow the rules
  for the regions you serve (for example GDPR, CAN-SPAM, PDPL).
- Honour the unsubscribe link and suppression lists from the platform.

## Transactional vs campaign messages

- Transactional messages (receipts, password resets, order confirmations)
  are triggered by a user action and must be delivered even if the user opted
  out of marketing. Send them through a transactional channel or API where the
  platform offers one.
- Campaign messages (promotions, newsletters, nurture journeys) require
  consent and can be throttled, segmented and delayed.
- Do not put promotional content in transactional messages.
- Critical security email (such as password reset) should not depend on a
  marketing pipeline being healthy.

## Server vs client SDKs

- **Server-side** (REST API or server SDK): use for business events, identity
  sync, and anything that must not be lost or forged. Secrets stay on the
  server.
- **Client-side** (web or mobile SDK): use for page views, UI interaction
  events, push tokens and in-app messaging. Use only the public or
  workspace key. Never ship a private API key to the browser.
- Avoid sending the same event from both sides. Pick one source per event.
- Check the platform's data region or data centre and use the matching base
  URL.

## Batching, rate limits and retries

- Use the batch or bulk endpoint for backfills and high-volume sends.
- Respect documented rate limits. Honour `429` and `Retry-After`.
- Retry network errors and 5xx with exponential backoff and jitter. Do not
  retry 4xx other than 429.
- Send from a queue or background job so tracking never blocks the user
  request. Set timeouts on every call.
- Make sends idempotent with the platform's dedupe key or your own event ID.
- Tracking failures must not break the main business flow. Log, alert and
  move on.

## PII minimisation

- Send the least data that does the job. Prefer IDs and segments over free
  text.
- Do not send passwords, card data, government IDs, health data or raw
  addresses unless the spec approves it.
- Hash or tokenise identifiers when a platform feature allows it.
- Keep PII out of event names and out of logs.
- Check data residency and the platform's data processing agreement for
  regulated data.

## Testing

- Use a test workspace or sandbox project, with separate keys from
  production.
- Verify the event arrives with the right name, attributes and user in the
  platform's live debugger.
- Add unit tests for the payload builders and a contract test for the schema.
- Test opt-out, re-subscribe and deleted-user paths.

## Checklist

- [ ] Platform, channels and data region confirmed
- [ ] Stable user ID; identify and alias handled
- [ ] Event catalogue updated; changes listed in the task summary
- [ ] Consent stored and respected per channel
- [ ] Transactional and campaign messages kept separate
- [ ] Server for business events; client only for UI events; no private keys
  in the browser
- [ ] Queue, timeout, backoff and dedupe in place
- [ ] No PII beyond what the spec approves
- [ ] Tested against a sandbox workspace
