import { PrismaClient } from "../../generated/prisma/client.js";
import PrismaDevClient from "../../lib/PrismaDevClient.js";
import RedisClient from "../../lib/RedisClient.js";

import { RepositoryContainerType } from "./RepositoryContainerType.js";

import PrismaAdoption from "../prisma/prisma_repository/PrismaAdoption.js";
import PrismaFormRequest from "../prisma/prisma_repository/PrismaFormRequest.js";
import PrismaFormResponse from "../prisma/prisma_repository/PrismaFormResponse.js";
import PrismaOwner from "../prisma/prisma_repository/PrismaOwner.js";
import PrismaPet from "../prisma/prisma_repository/PrismaPet.js";
import PrismaPhoto from "../prisma/prisma_repository/PrismaPhoto.js";
import PrismaUser from "../prisma/prisma_repository/PrismaUser.js";

import { ServiceContainerType } from "./ServiceContainerType.js";

import EncryptionService from "../services/EncryptionService.js";
import FormResponseQueryService from "../services/FormResponseQueryService.js";
import HashService from "../services/HashService.js";
import RedisService from "../services/RedisService.js";
import S3Service from "../services/S3Service.js";
import PhotoService from "../services/PhotoService.js";

// vou fazer uma factory para criar os containers de repositorio e serviço.
export default class ContainerFactory {
    private prisma: PrismaClient | undefined;
    constructor(private readonly prismaDevClient: PrismaDevClient, private readonly redisClient: RedisClient) {}

    async init() {
        await Promise.all([this.prismaDevClient.connect(), this.redisClient.connect()]);
        this.prisma = this.prismaDevClient.get();
    }

    getRepositoryContainer(): RepositoryContainerType {
        if (!this.prisma) throw new Error("Prisma isn't defined");
        const encryptionKey: string | undefined = process.env.ENCRYPTION_KEY;
        const encryptionKeyId: string | undefined = process.env.ENCRYPTION_KEY_ID;

        if (!encryptionKey || !encryptionKeyId) throw new Error("Encryption parameters couldn't be resolved.");
        return {
            adoption: new PrismaAdoption(this.prisma),
            owner: new PrismaOwner(this.prisma, new EncryptionService(encryptionKey, encryptionKeyId)),
            pet: new PrismaPet(this.prisma),
            user: new PrismaUser(this.prisma),
            form_request: new PrismaFormRequest(this.prisma),
            form_response: new PrismaFormResponse(this.prisma),
            photo: new PrismaPhoto(this.prisma),
        };
    }

    getServiceContainer(): ServiceContainerType {
        if (!this.prisma) throw new Error("Prisma isn't defined");
        const encryptionKey: string | undefined = process.env.ENCRYPTION_KEY;
        const encryptionKeyId: string | undefined = process.env.ENCRYPTION_KEY_ID;

        if (!encryptionKey || !encryptionKeyId) throw new Error("Encryption parameters couldn't be resolved.");

        const redisService = new RedisService(this.redisClient.get());

        return {
            cacheService: redisService,
            photoStorageService: new S3Service(redisService),
            encryptionService: new EncryptionService(encryptionKey, encryptionKeyId),
            hashService: new HashService(),
            queryService: new FormResponseQueryService(this.prisma),
            photoService: new PhotoService(new PrismaPhoto(this.prisma), new S3Service(redisService)),
        };
    }
}
