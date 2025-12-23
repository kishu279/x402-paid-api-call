import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client, x402HTTPClient } from "@x402/core/client";
import { registerExactSvmScheme } from "@x402/svm/exact/client";
import { createKeyPairSignerFromBytes } from "@solana/kit";
import { base58 } from "@scure/base";

// create signer
const svmSigner = await createKeyPairSignerFromBytes(
  base58.decode(process.env.SOLANA_PRIVATE_KEY!)
);

// create x402 client and register exact svm scheme
const client = new x402Client();
registerExactSvmScheme(client, { signer: svmSigner });

// wrap the fetch function along with client
const fetchWithPayment = wrapFetchWithPayment(fetch, client);

async function makePaymentApiCall() {
  // Make request - payment is handled automatically
  const response = await fetchWithPayment("http://localhost:4021/api/weather", {
    method: "GET",
  });

  const data = await response.json();
  console.log("Response:", data);

  if (response.ok) {
    const httpClient = new x402HTTPClient(client);
    const paymentResponse = httpClient.getPaymentSettleResponse((name) =>
      response.headers.get(name)
    );
    console.log("Payment settled:", paymentResponse);
  } else {
    console.error("Request failed with status:", response.status);
  }
}

async function makeNonPaymentCall() {
  const response = await fetch("http://localhost:4021/api/health", {
    method: "GET",
  });

  console.log("Health Check Response Status:", response.status);

  const data = await response.json();

  if (response.status == 200) {
    console.log("Health Check Data:", data);
  } else {
    console.error("Health Check Failed:", data);
  }
}

async function main() {
  await makeNonPaymentCall();
  await makePaymentApiCall();
}

main();
