import { RedisClientType } from "redis";

export default class RedisService {
    private redisClient: RedisClientType;

    constructor(redisClient: RedisClientType) {
        this.redisClient = redisClient;
    }

    async get(key: string): Promise<string | null> {
        const url = await this.redisClient.get(key);
        console.log("URL: ", url);
        return url;
    }

    async set(key: string, value: string): Promise<void> {
        await this.redisClient.set(key, value, { expiration: { type: "EX", value: 600 } }); // 10 minutes
    }
}
