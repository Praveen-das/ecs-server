const express = require("express");

const app = express();
const PORT = process.env.PORT || 3001;
const SERVICE_NAME = "users-service";

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("this is users service");
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// --------------- Start ---------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`[${SERVICE_NAME}] Listening on port ${PORT}`);
});
