const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const cache = new Map();

async function apiFootball(endpoint) {
  const apiKey = process.env.APISPORTS_KEY;

  if (!apiKey) {
    throw new Error("API key is not configured");
  }

  const cached = cache.get(endpoint);

  if (cached && Date.now() - cached.time < 10 * 60 * 1000) {
    return cached.data;
  }

  const response = await fetch(
    `https://v3.football.api-sports.io/${endpoint}`,
    {
      headers: {
        "x-apisports-key": apiKey
      }
    }
  );

  const data = await response.json();

  if (!response.ok || (data.errors && Object.keys(data.errors).length > 0)) {
    throw new Error(JSON.stringify(data.errors || data));
  }

  cache.set(endpoint, {
    data,
    time: Date.now()
  });

  return data;
}

app.get("/", (req, res) => {
  res.send("MultiSport AI API is running!");
});

app.get("/api/fixtures", async (req, res) => {
  try {
    const date = req.query.date;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        error: "Provide a date in YYYY-MM-DD format"
      });
    }

    const data = await apiFootball(`fixtures?date=${date}`);
    res.json(data);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/analyze", async (req, res) => {
  try {
    const fixtureId = req.query.fixture;

    if (!fixtureId || !/^\d+$/.test(fixtureId)) {
      return res.status(400).json({
        error: "Provide a valid fixture ID"
      });
    }

    const matchData = await apiFootball(
      `fixtures?id=${fixtureId}`
    );

    const match = matchData.response?.[0];

    if (!match) {
      return res.status(404).json({
        error: "Match not found"
      });
    }

    const home = match.teams.home;
    const away = match.teams.away;
const toDate = "2024-12-31";
const fromDate = "2024-01-01";
    const [homeData, awayData, h2hData] = await Promise.all([
  apiFootball(`fixtures?team=${home.id}&season=2024&from=${fromDate}&to=${toDate}&status=FT`),
apiFootball(`fixtures?team=${away.id}&season=2024&from=${fromDate}&to=${toDate}&status=FT`),
  apiFootball(`fixtures/headtohead?h2h=${home.id}-${away.id}&from=${fromDate}&to=${toDate}`)
]);


    
function summarize(fixtures, teamId, venue = "all") {
  let games = (fixtures.response || [])
    .filter(game => {
      const isHome = game.teams.home.id === teamId;

      if (venue === "home") return isHome;
      if (venue === "away") return !isHome;

      return true;
    })
    .sort((a, b) =>
      new Date(b.fixture.date) - new Date(a.fixture.date)
    )
    .slice(0, 5);

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;
  let count = 0;

  games.forEach(game => {
    const isHome = game.teams.home.id === teamId;
    const scored = isHome ? game.goals.home : game.goals.away;
    const conceded = isHome ? game.goals.away : game.goals.home;

    if (scored === null || conceded === null) return;

    count++;
    goalsFor += scored;
    goalsAgainst += conceded;

    if (scored > conceded) wins++;
    else if (scored === conceded) draws++;
    else losses++;
  });

  return {
    matches: count,
    wins,
    draws,
    losses,
    averageGoalsScored: count
      ? Number((goalsFor / count).toFixed(2))
      : null,
    averageGoalsConceded: count
      ? Number((goalsAgainst / count).toFixed(2))
      : null
  };
}
      const games = (fixtures.response || [])
  .sort((a, b) => new Date(b.fixture.date) - new Date(a.fixture.date))
  .slice(0, 5);

      let wins = 0;
      let draws = 0;
      let losses = 0;
      let goalsFor = 0;
      let goalsAgainst = 0;

      games.forEach(game => {
        const isHome = game.teams.home.id === teamId;
        const scored = isHome ? game.goals.home : game.goals.away;
        const conceded = isHome ? game.goals.away : game.goals.home;

        if (scored === null || conceded === null) return;

        goalsFor += scored;
        goalsAgainst += conceded;

        if (scored > conceded) wins++;
        else if (scored === conceded) draws++;
        else losses++;
      });

      const count = games.length;

      return {
        matches: count,
        wins,
        draws,
        losses,
        averageGoalsScored: count
          ? Number((goalsFor / count).toFixed(2))
          : null,
        averageGoalsConceded: count
          ? Number((goalsAgainst / count).toFixed(2))
          : null
      };
    }

    res.json({
      match: {
        fixtureId,
        homeTeam: home.name,
        awayTeam: away.name,
        date: match.fixture.date,
        league: match.league.name
      },
  homeRecentForm: summarize(homeData, home.id),
awayRecentForm: summarize(awayData, away.id),

homeVenueForm: summarize(homeData, home.id, "home"),
awayVenueForm: summarize(awayData, away.id, "away"),
      headToHead: (h2hData.response || [])
  .filter(game =>
    game.fixture.id !== Number(fixtureId) &&
    game.goals.home !== null &&
    game.goals.away !== null &&
    ["FT", "AET", "PEN"].includes(game.fixture.status.short)
  )
  .map(game => ({
        date: game.fixture.date,
        home: game.teams.home.name,
        away: game.teams.away.name,
        score: `${game.goals.home}-${game.goals.away}`
      })),
      note: "Statistics are descriptive, not guaranteed predictions."
    });

  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`MultiSport AI running on port ${PORT}`);
});
