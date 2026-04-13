const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const voteController = require("../controllers/voteController");

router.post("/", auth, voteController.castVote);
router.get("/check/:electionId", auth, voteController.checkIfVoted);


module.exports = router;