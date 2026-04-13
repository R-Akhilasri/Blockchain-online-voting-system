const express = require("express");
const router = express.Router();
const User = require("../models/User");
const auth = require("../middleware/authMiddleware");

router.get("/voters",  async (req, res) => {
  const voters = await User.find({ role: "voter" });
  res.json(voters);
});


// Update voter
router.put("/voters/:id", async (req, res) => {
  const updated = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    { returnDocument: "after" }
  );
  res.json(updated);
});

// Delete voter
router.delete("/voters/:id", async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});


module.exports = router;