import { createClient, RedisClientType } from "redis";

export default class RedisClient {
    private redisClient: RedisClientType;
    private isConnected: boolean = false;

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

        this.redisClient.on("error", (err) => {
            console.error("Erro no Cliente Redis", err);
            throw new Error("Couldn't connect to redis client.");
        });
    }

    async connect(retries = 10): Promise<void> {
        if (this.isConnected == true) {
            console.log("Already connected");
            return;
        }
        for (let i = 0; i < retries; i++) {
            try {
                await this.redisClient.connect();
                console.log("✅ Redis connected");
                this.isConnected = true;
                return;
            } catch (err) {
                console.log(`⏳ Waiting for redis... (${i + 1}/${retries})`);
                await new Promise((res) => setTimeout(res, 2000));
            }
        }

        throw new Error("❌ Redis not reachable after retries");
    }

    get(): RedisClientType {
        if (this.isConnected == false) throw new Error("First connect the redis client.");
        return this.redisClient;
    }

    async disconnect(): Promise<void> {
        this.isConnected = false;
        await this.redisClient.quit();
    }
}
