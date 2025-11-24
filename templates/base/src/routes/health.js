import { Router } from "express";

export const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: API is healthy
 */
router.get("/", (req, res) => {
    res.json({
        status: "ok",
        timestamp: new Date().toISOString()
    });
});