import jwt from "jsonwebtoken";
import prisma from "../db/client.js";

const JWT_SECRET = process.env.JWT_SECRET || "make-sure-to-change-this-in-production";

export async function requireAuth(req, res, next) {
    try {
        const header = req.headers.authorization || "";

        // Check if the header is present with a Bearer token
        if (!header.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Missing or invalid authorization header" });
        }
        const token = header.replace("Bearer ", "").trim();

        // Verify the token
        const payload = jwt.verify(token, JWT_SECRET);

        // Fetch user details from the database
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
                name: true
            }
        });
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        // Add the user to the request object
        req.user = user;

        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
