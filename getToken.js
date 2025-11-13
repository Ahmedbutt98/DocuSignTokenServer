// getToken.js
import fs from "fs";
import jwt from "jsonwebtoken";
import fetch from "node-fetch";

const PRIVATE_KEY = fs.readFileSync("./private.pem");
const integrationKey = "b58aceed-0950-45e3-9c8a-8a346cea70ef";  // Your Integration Key
const userId = "857268ff-0ce7-4976-9798-4b88cc1caaa0";            // Your User GUID

const payload = {
  iss: integrationKey,
  sub: userId,
  aud: "account.docusign.com",
  scope: "signature impersonation"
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
console.log(data);
