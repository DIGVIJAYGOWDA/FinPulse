const express = require("express");
const auth = require("../middleware/auth");
const { list, create, update, remove } = require("../controllers/budgetController");

const router = express.Router();

router.use(auth);
router.route("/").get(list).post(create);
router.route("/:id").put(update).delete(remove);

module.exports = router;
