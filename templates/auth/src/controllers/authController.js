import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../db/client.js";

const JWT_SECRET = process.env.JWT_SECRET || "make-sure-to-change-this-in-production";

export async function register(req, res, next) {
    try {
        const { email, password, name } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        // Check if user already exists
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(409).json({ error: "User already exists" });
        }

        // Hash the password
        const hashed = await bcrypt.hash(password, 10);

        // Create the user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashed,
                name: name || null
            }
        });

        // Generate JWT token and return
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
        return res.status(201).json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            }
        });
    } catch (err) {
        next(err);
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        // Find the user by email
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Validate password
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Generate JWT token and return
        const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name
            }
        });
    } catch (err) {
        next(err);
    }
}

export async function me(req, res, next) {
    try {
        if (!req.user) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        // Return user details
        return res.json({
            user: {
                id: req.user.id,
                email: req.user.email,
                name: req.user.name
            }
        });
    } catch (err) {
        next(err);
    }
}
