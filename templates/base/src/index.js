import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`[💨 Breeze] API running at http://localhost:${port}`);
});
