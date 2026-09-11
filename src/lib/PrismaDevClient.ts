import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

declare const globalThis: {
    prismaGlobal: PrismaClient;
} & typeof global;

export default class PrismaDevClient {
    private prisma: PrismaClient;
    constructor() {
        if (
            !process.env.DATABASE_HOST ||
            !process.env.DATABASE_USER ||
            !process.env.DATABASE_PASSWORD ||
            !process.env.DATABASE_NAME ||
            !process.env.DATABASE_PORT
        )
            throw new Error("Couldn't find information to connect to Prisma DB.");
        const adapter = new PrismaMariaDb({
            host: process.env.DATABASE_HOST,
            user: process.env.DATABASE_USER,
            password: process.env.DATABASE_PASSWORD,
            database: process.env.DATABASE_NAME,
            port: Number(process.env.DATABASE_PORT),
            connectionLimit: 3, // Optional: configure connection pool size
            allowPublicKeyRetrieval: true,
        });

        const prismaClientSingleton = () => {
            return new PrismaClient({ adapter: adapter });
        };

        this.prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

        if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = this.prisma;
    }

    async connect(retries = 10): Promise<void> {
        for (let i = 0; i < retries; i++) {
            try {
                await this.prisma.$connect();
                console.log(`✅ Database connected on ${i + 1} tries`);
                return;
            } catch (err) {
                console.log(`⏳ Waiting for database... (${i + 1}/${retries})`);
                await new Promise((res) => setTimeout(res, 2000));
            }
        }

        throw new Error("❌ Database not reachable after retries");
    }

    get() {
        return this.prisma;
    }
}
