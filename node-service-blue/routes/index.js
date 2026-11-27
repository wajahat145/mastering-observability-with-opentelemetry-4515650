const express = require("express");
const { trace, SpanStatusCode } = require("@opentelemetry/api");

const router = express.Router();
const { MongoClient } = require("mongodb");
const pkg = require("../package.json");

const tracer = trace.getTracer(pkg.name, pkg.version);

const uri = "mongodb://localhost";
const client = new MongoClient(uri);

// Fibonacci function to simulate delay
function fibonacci(n) {
  if (n < 2) {
    return n;
  }
  return fibonacci(n - 1) + fibonacci(n - 2);
}

/* GET home page. */
router.get("/", async (req, res, next) => {
  const requestSpan = trace.getActiveSpan();
  try {
    if (req.query.choice) {
      // Attribute: filter traces by vote in Jaeger
      requestSpan?.setAttribute("vote.choice", req.query.choice);
    }

    await client.connect({ useNewUrlParser: true });

    const database = client.db("voting");
    const votes = database.collection("votes");

    if (req.query.choice === "clear") {
      // This will delete all documents in the votes collection
      await votes.deleteMany({});
    } else if (req.query.choice) {
      // Insert a new document with the choice
      await votes.insertOne({ choice: req.query.choice });
    }

    const spaces = await votes.countDocuments({ choice: "spaces" });
    const tabs = await votes.countDocuments({ choice: "tabs" });

    // Event: a timestamped note on the span
    requestSpan?.addEvent("votes.counted", {
      "votes.spaces": spaces,
      "votes.tabs": tabs
    });

    if (Math.random() < 0.5 && req.query.choice === "tabs") {
      tracer.startActiveSpan("fibonacci", (span) => {
        fibonacci(40);
        span.end();
      });
    }

    return res.json({
      spaces,
      tabs
    });
  } catch (err) {
    // Record the error and mark the span as failed
    requestSpan?.recordException(err);
    requestSpan?.setStatus({ code: SpanStatusCode.ERROR, message: err.message });
    return next(err);
  }
});

module.exports = router;
