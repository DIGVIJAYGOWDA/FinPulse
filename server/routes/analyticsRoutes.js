const express = require("express");
const auth = require("../middleware/auth");
const { summary, trends, categories } = require("../controllers/analyticsController");

const router = express.Router();

router.use(auth);
router.get("/summary", summary);
router.get("/trends", trends);
router.get("/categories", categories);

module.exports = router;
