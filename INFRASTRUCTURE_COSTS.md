# Infrastructure costs

**Current spend: ₹0. Nothing here is activated.** Every paid tier needs owner approval.

Rate: USD 1 = ₹94.48, EUR 1 = ₹106.04 (Frankfurter, 5 Nov 2026). GPU monthly figures assume 730 hours. Taxes excluded unless noted. Prices were read on 2026-11-06 and change often; recheck before buying.

## Prices

| Option | INR/month | Region | Notes |
|---|---|---|---|
| Hetzner CX43, 8 vCPU/16 GB | 1,749 | EU | Showed as unavailable when fetched |
| Hetzner CPX42, 8/16 | 9,967 | Singapore | |
| Contabo VPS 8, 8/24 | 1,188 | India; fee unverified | 24-month term, tax included |
| Hostinger KVM 8, 8/32 | 2,199, renews 4,399 | Mumbai | 24-month term |
| Oracle A1, 2 OCPU/12 GB | 0 | Home region | Idle reclaim, capacity errors: dev only |
| Vast RTX 3060 | 4,759 | Japan, Thailand seen | Median of a truncated listing |
| Vast A4000 | 5,028 | Japan | Same listing |
| RunPod A4000, community/secure | 11,725 / 17,243 | Unconfirmed | |
| Hetzner GEX45, RTX PRO 4000 24 GB | 22,693, plus 22,162 setup | Helsinki | |
| TensorDock RTX 4090 | from 24,140 | Unconfirmed | |
| RunPod RTX 4090, community/secure | 23,450 / 61,384 | Unconfirmed | |
| RunPod L4, community/secure | 30,347 / 40,692 | Unconfirmed | |
| Vast RTX 4090 | 32,416 | Varies | Third-party tracker |
| E2E L4 | 35,770-39,313 | Delhi NCR, Chennai | E2E's own pages conflict |

Mumbai ping: Singapore 54 ms, Nuremberg 115, Tokyo 141, Helsinki 154.

## Estimated capacity (not measured)

These assume one GPU running an 8B quantized LLM, STT and TTS, with first audio within 1.5 s. Load-test before setting plan limits.

| Tier | Concurrent calls | INR/month |
|---|---|---|
| This laptop | 1, development only | 0 |
| Oracle free | 0-1, LLM remote | 0 |
| 8 vCPU VPS | 1-2, LLM remote | 1,188-9,967 |
| RTX 3060 / A4000 | 2-4 | 4,759-17,243 |
| L4 / GEX45 | 4-8 | 22,693-40,692 |
| RTX 4090 | 8-15 | 23,450-61,384 |

## Monitoring and TLS

- **TLS:** Caddy, automatic HTTPS, no cost.
- **Metrics:** Prometheus (15-day retention by default); Grafana (512 MB minimum) or Grafana Cloud Free.
- **Errors:** GlitchTip (256-512 MB; license unconfirmed). Self-hosted Sentry needs 16 GB plus swap, too heavy for now.
- **Not priced:** domain, email, backups storage, TURN bandwidth, payment fees.
