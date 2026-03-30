import "dotenv/config";
import express, { Application } from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

import PrismaContainer from "./infra/prisma/PrismaContainer.js";
import ServiceContainer from "./infra/services/ServiceContainer.js";
import GetPublicRouter from "./infra/routers/public_router.js";
import GetProtectedRouter from "./infra/routers/protected_router.js";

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
    const serviceContainer = new ServiceContainer();

    await Promise.all([serviceContainer.start(), prismaContainer.start()]);

    const repositoryContainer = prismaContainer.get();
    const serviceContainerType = serviceContainer.get();

    app.use("/api", GetPublicRouter(repositoryContainer, serviceContainerType));
    app.use("/api", authenticateToken, GetProtectedRouter(repositoryContainer, serviceContainerType));

    return app;
}
