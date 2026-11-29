
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("MultiSport AI API is running!");
});

app.get("/api/fixtures", async (req, res) => {
  try {
    const apiKey = process.env.APISPORTS_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "API key is not configured"
      });
    }

    const date = req.query.date;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        error: "Provide a date in YYYY-MM-DD format"
      });
    }

    const response = await fetch(
      `https://v3.football.api-sports.io/fixtures?date=${date}`,
      {
        headers: {
          "x-apisports-key": apiKey
        }
      }
    );

    const data = await response.json();
    res.status(response.status).json(data);

  } catch (error) {
    res.status(500).json({
      error: "Unable to retrieve fixtures"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`MultiSport AI running on port ${PORT}`);
});
