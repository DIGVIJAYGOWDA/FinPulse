const express = require("express");
const auth = require("../middleware/auth");
const { list, create, remove } = require("../controllers/transactionController");

const router = express.Router();
router.use(auth);
router.route("/").get(list).post(create);
router.delete("/:id", remove);
module.exports = router;
