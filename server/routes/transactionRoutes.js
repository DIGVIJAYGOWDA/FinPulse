const express = require("express");
const auth = require("../middleware/auth");
const {
  list,
  getById,
  create,
  update,
  remove,
} = require("../controllers/transactionController");

const router = express.Router();

router.use(auth);
router.route("/").get(list).post(create);
router.route("/:id").get(getById).put(update).delete(remove);

module.exports = router;
