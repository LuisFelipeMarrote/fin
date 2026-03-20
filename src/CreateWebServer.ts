import "dotenv/config";
import express, { Application } from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

import PrismaContainer from "./infra/prisma/PrismaContainer.js";
import GetPublicRouter from "./infra/routers/public_router.js";
import GetProtectedRouter from "./infra/routers/protected_router.js";
import RedisClient from "./lib/RedisClient.js";
import RedisService from "./infra/services/RedisService.js";

declare global {
    namespace Express {
        interface Request {
            user?: any; // Replace `any` with the appropriate type for `user`
        }
    }
}

export async function CreateWebServer(): Promise<Application> {
    const app = express();

    app.use(cookieParser());
    app.use(express.json());

    app.use(
        cors({
            origin: "https://localhost",
            credentials: true,
        })
    );

    function authenticateToken(req: any, res: any, next: any) {
        const token = req.cookies.token;
        if (!token) return res.status(401).json({ message: "Unauthorized" });

        try {
            const JWT_SECRET: string | undefined = process.env.JWT_SECRET;
            if (!JWT_SECRET) throw new Error("No secret defined.");
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = decoded; // Attach user data to the request
            next(); // Allow request to continue
        } catch (err) {
            return res.status(403).json({ message: "Forbidden: Invalid token" });
        }
    }

    const prismaContainer = new PrismaContainer();
    const redisClient = new RedisClient();

    await Promise.all([redisClient.connect(), prismaContainer.start()]);

    const repositoryContainer = prismaContainer.get();
    const redisService = new RedisService(redisClient.get());

    app.use("/api", GetPublicRouter(repositoryContainer));
    app.use("/api", authenticateToken, GetProtectedRouter(repositoryContainer, redisService));

    return app;
}
