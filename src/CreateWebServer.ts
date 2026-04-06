import "dotenv/config";
import express, { Application } from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

import GetPublicRouter from "./infra/routers/public_router.js";
import GetProtectedRouter from "./infra/routers/protected_router.js";
import ContainerFactory from "./infra/container/ContainerFactory.js";
import PrismaDevClient from "./lib/PrismaDevClient.js";
import RedisClient from "./lib/RedisClient.js";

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

    const containerFactory = new ContainerFactory(new PrismaDevClient(), new RedisClient());
    await containerFactory.init();

    const repositoryContainer = containerFactory.getRepositoryContainer();
    const serviceContainer = containerFactory.getServiceContainer();

    app.use("/api", GetPublicRouter(repositoryContainer, serviceContainer));
    app.use("/api", authenticateToken, GetProtectedRouter(repositoryContainer, serviceContainer));

    return app;
}
