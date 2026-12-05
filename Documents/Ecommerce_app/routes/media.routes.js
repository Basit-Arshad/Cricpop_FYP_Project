const express = require("express");
const { handleSearchPexels } = require("../controllers/media.controller");
const { protect, authorizeRoles } = require("../middlewares/auth.middleware");

const router = express.Router();
router.get("/pexels", protect, authorizeRoles("admin"), handleSearchPexels);

module.exports = router;
