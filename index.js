import fs from "fs";
import jwt from "jsonwebtoken";
import fetch from "node-fetch";
import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

// Read private key
const PRIVATE_KEY = fs.readFileSync("./private.pem", "utf8");
const INTEGRATION_KEY =
  process.env.INTEGRATION_KEY || "b58aceed-0950-45e3-9c8a-8a346cea70ef";
const USER_ID = process.env.USER_ID || "857268ff-0ce7-4976-9798-4b88cc1caaa0";

// Root endpoint
app.get("/", (req, res) => {
  res.send(
    "✅ DocuSign Token Server is running. Use /token to get your access token."
  );
});

// Function to generate token
async function generateToken() {
  const payload = {
    iss: INTEGRATION_KEY,
    sub: USER_ID,
    aud: "account.docusign.com",
    scope: "signature impersonation",
  };

  const jwtToken = jwt.sign(payload, PRIVATE_KEY, {
    algorithm: "RS256",
    expiresIn: "1h",
  });

  const res = await fetch("https://account.docusign.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwtToken,
    }),
  });

  const data = await res.json();
  return data.access_token;
}

// /token endpoint
app.get("/token", async (req, res) => {
  try {
    const token = await generateToken();
    res.json({ access_token: token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate token" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ DocuSign Token Server running on port ${PORT}`);
});
