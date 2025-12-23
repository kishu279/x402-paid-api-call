# x402 Payment-Gated API Guide

This guide explains how to implement and call a payment-gated API using the [x402 protocol](https://www.x402.org/). x402 leverages the HTTP 402 "Payment Required" status code to enable seamless, programmatic payments.

## 1. Server Implementation

The server uses `@x402/express` to protect endpoints.

### Configuration

- **Wallet Address**: The Solana address to receive payments.
- **Price**: Defined in USD (e.g., `"$0.01"`).
- **Network**: CAIP-2 format (e.g., `solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1` for Base Sepolia).

### Example

```typescript
app.use(
  paymentMiddleware(
    {
      "GET /api/weather": {
        accepts: [
          {
            scheme: "exact",
            price: "$0.01",
            network: "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1",
            payTo: WALLET_ADDRESS,
          },
        ],
        description: "Get current weather data",
      },
    },
    server
  )
);
```

## 2. Client Implementation (Making the Call)

To call a protected endpoint, use `@x402/fetch` which automatically handles the 402 challenge-response flow.

### Prerequisites

- A Solana private key (stored in `SOLANA_PRIVATE_KEY` environment variable).
- `@x402/fetch`, `@x402/core`, and `@x402/svm` packages.

### Steps

1. **Initialize Signer**: Create a signer from your private key.
2. **Setup x402 Client**: Register the payment scheme (e.g., `exact`).
3. **Wrap Fetch**: Use `wrapFetchWithPayment` to create a payment-aware fetch function.

### Example

```typescript
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { registerExactSvmScheme } from "@x402/svm/exact/client";

const client = new x402Client();
registerExactSvmScheme(client, { signer: svmSigner });

const fetchWithPayment = wrapFetchWithPayment(fetch, client);

const response = await fetchWithPayment("http://localhost:4021/api/weather");
const data = await response.json();

// Optional: Verify payment settlement
if (response.ok) {
  const httpClient = new x402HTTPClient(client);
  const paymentResponse = httpClient.getPaymentSettleResponse((name) =>
    response.headers.get(name)
  );
  console.log("Payment settled:", paymentResponse);
}
```

## References

- **Official Documentation**: [x402 GitBook](https://x402.gitbook.io/x402)
- **GitHub Repository**: [coinbase/x402](https://github.com/coinbase/x402)
- **Protocol Overview**: [x402.org](https://www.x402.org/)
