import CacheServiceInterface from "../interface_services/CacheServiceInterface.js";
import EncryptionServiceInterface from "../interface_services/EncryptionServiceInterface.js";
import HashServiceInterface from "../interface_services/HashServiceInterface.js";
import PhotoStorageServiceInterface from "../interface_services/PhotoStorageServiceInterface.js";

import RedisClient from "../../lib/RedisClient.js";
import RedisService from "../services/RedisService.js";
import EncryptionService from "./EncryptionService.js";
import HashService from "./HashService.js";
import S3Service from "./S3Service.js";

export type ServiceContainerType = {
    photoStorageService: PhotoStorageServiceInterface;
    cacheService: CacheServiceInterface<string>;
    encryptionService: EncryptionServiceInterface;
    hashService: HashServiceInterface;
};

export default class ServiceContainer {
    private redisClient: RedisClient;

    constructor() {
        this.redisClient = new RedisClient();
    }

    async start(retries = 10): Promise<void> {
        for (let i = 0; i < retries; i++) {
            try {
                await this.redisClient.connect();
                console.log("✅ Redis connected");
                return;
            } catch (err) {
                console.log(`⏳ Waiting for redis... (${i + 1}/${retries})`);
                await new Promise((res) => setTimeout(res, 2000));
            }
        }

        throw new Error("❌ Redis not reachable after retries");
    }

    get(): ServiceContainerType {
        const encryptionKey: string | undefined = process.env.ENCRYPTION_KEY;
        const encryptionKeyId: string | undefined = process.env.ENCRYPTION_KEY_ID;

        if (!encryptionKey || !encryptionKeyId) throw new Error("Encryption parameters couldn't be resolved.");

        const redisService = new RedisService(this.redisClient.get());

        return {
            cacheService: redisService,
            photoStorageService: new S3Service(redisService),
            encryptionService: new EncryptionService(encryptionKey, encryptionKeyId),
            hashService: new HashService(),
        };
    }
}
