const express = require("express");
const auth = require("../middleware/auth");
const {
  list,
  create,
  update,
  contribute,
  remove,
} = require("../controllers/goalController");

const router = express.Router();

router.use(auth);
router.route("/").get(list).post(create);
router.route("/:id").put(update).delete(remove);
router.patch("/:id/contribute", contribute);

module.exports = router;
