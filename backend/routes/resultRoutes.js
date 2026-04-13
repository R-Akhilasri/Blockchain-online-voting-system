const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getElectionResults,
} = require("../controllers/resultController");

// GET results of one election
// router.get("/:electionId", getElectionResults);
router.get("/:electionId", authMiddleware, getElectionResults);
const { publishResult, unpublishResult } = require("../controllers/resultController");

router.post("/publish/:id",publishResult);
router.post("/unpublish/:id",unpublishResult);


module.exports = router;