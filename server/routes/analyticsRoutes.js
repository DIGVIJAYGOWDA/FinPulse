const express = require("express");
const auth = require("../middleware/auth");
const { summary } = require("../controllers/analyticsController");

const router = express.Router();
router.get("/summary", auth, summary);
module.exports = router;
