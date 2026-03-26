import { RedisClientType } from "redis";
import CacheServiceInterface from "../interface_services/CacheServiceInterface.js";

export default class RedisService implements CacheServiceInterface<string> {
    private redisClient: RedisClientType;

    constructor(redisClient: RedisClientType) {
        this.redisClient = redisClient;
    }

    async get(key: string): Promise<string | null> {
        const url = await this.redisClient.get(key);
        return url;
    }

    async set(key: string, value: string): Promise<void> {
        await this.redisClient.set(key, value, { expiration: { type: "EX", value: 600 } }); // 10 minutes
    }
}
