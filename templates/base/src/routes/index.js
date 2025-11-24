import { Router } from "express";
import { router as healthRouter } from "./health.js";

const router = Router();

router.get("/", (req, res) => {
    res.json({
        message: "💨 That was a Breeze!",
        timestamp: new Date().toISOString()
    });
});

router.use("/health", healthRouter);

export default router;