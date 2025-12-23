import express from "express";
import { paymentMiddleware } from "@x402/express";
import type { Request, Response } from "express";
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { registerExactSvmScheme } from "@x402/svm/exact/server";

// wallet address to receive payments
const WALLET_ADDRESS = "Cw2VW7tg7inFCLDSQBy52LyKHKZiqALe2JNadGnQFacL";

const facilitatorClient = new HTTPFacilitatorClient({
  url: "https://x402.org/facilitator",
});

const server = new x402ResourceServer(facilitatorClient);
registerExactSvmScheme(server);

const app = express();

app.use(express.json());
app.use(
  paymentMiddleware(
    {
      "GET /api/weather": {
        accepts: [
          {
            scheme: "exact",
            asset: "sol",
            price: "0.1", // USDC amount in dollars
            network: "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1", // Base Sepolia (CAIP-2 format)
            payTo: WALLET_ADDRESS,
          },
        ],
        description: "Get current weather data for any location",
        mimeType: "application/json",
      },
    },
    server
  )
);

app.get("/api/health", async (req: Request, res: Response) => {
  // for checking the health of the server
  res.status(200).send(
    JSON.stringify({
      status: true,
      message: "success",
    })
  );
});

app.get("/api/weather", (req, res) => {
  res.send({
    report: {
      weather: "sunny",
      temperature: 70,
    },
  });
});

async function main() {
  app.listen("4021", () => {
    console.log("server is listening on port 4021");
  });
}

main();
