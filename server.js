const http = require("http");

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = "gemini-2.5-flash";

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "https://omprakashjatav760-arch.github.io");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Content-Type", "application/json");

  if (req.method === "OPTIONS") {
    res.end();
    return;
  }

  if (req.url === "/" && req.method === "GET") {
    res.end(JSON.stringify({
      name: "Nexora AI",
      status: "Server is running"
    }));
    return;
  }

  if (req.url === "/chat" && req.method === "POST") {
    let body = "";

    req.on("data", chunk => body += chunk);

    req.on("end", async () => {
      try {
        const data = JSON.parse(body);

        if (!data.message || !API_KEY) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "Message or API key missing" }));
          return;
        }

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": API_KEY
            },
            body: JSON.stringify({
              contents: [{
                parts: [{ text: data.message }]
              }]
            })
          }
        );

        const result = await response.json();

        if (!response.ok) {
          res.statusCode = 502;
          res.end(JSON.stringify({ error: "Gemini API request failed" }));
          return;
        }

        const reply =
          result.candidates?.[0]?.content?.parts?.[0]?.text ||
          "कोई जवाब नहीं मिला।";

        res.end(JSON.stringify({ reply }));

      } catch (error) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: "Server error" }));
      }
    });

    return;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ error: "Not found" }));
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Nexora AI server running on port " + PORT);
});