import { createClient, RedisClientType } from "redis";

export default class RedisClient {
    redisClient: RedisClientType;

    constructor() {
        if (
            !process.env.REDIS_USERNAME ||
            !process.env.REDIS_PASSWORD ||
            !process.env.REDIS_HOST ||
            !process.env.REDIS_PORT
        )
            throw new Error("Couldn't find information to connect to Redis.");
        const username = process.env.REDIS_USERNAME;
        const password = process.env.REDIS_PASSWORD;
        const host = process.env.REDIS_HOST;
        const port = Number(process.env.REDIS_PORT);

        this.redisClient = createClient({
            username: username,
            password: password,
            socket: {
                host: host,
                port: port,
                connectTimeout: 10000,
                reconnectStrategy: (retries) => {
                    if (retries > 10) return new Error("Max retries reached");
                    return retries * 100;
                },
            },
        });

        this.redisClient.on("error", (err) => console.error("Erro no Cliente Redis", err));
    }

    async connect(): Promise<void> {
        await this.redisClient.connect();
    }

    get(): RedisClientType {
        return this.redisClient;
    }

    async disconnect(): Promise<void> {
        await this.redisClient.quit();
    }
}
