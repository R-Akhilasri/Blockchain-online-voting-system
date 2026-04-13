const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { verifyIdentity } = require("../controllers/verifyIdentity");

router.post(
  "/verify-identity",
  upload.single("idImage"),
  verifyIdentity
);

module.exports = router;