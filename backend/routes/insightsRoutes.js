    const express = require("express");
    const router = express.Router();
    const { getInsights } = require("../controllers/insightController");
    router.get("/dashboard", getInsights);

    module.exports = router;