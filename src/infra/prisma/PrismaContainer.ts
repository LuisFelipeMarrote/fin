import prisma from "../../lib/prisma.js";

import PrismaAdoption from "./prisma_repository/PrismaAdoption.js";
import PrismaFormRequest from "./prisma_repository/PrismaFormRequest.js";
import PrismaFormResponse from "./prisma_repository/PrismaFormResponse.js";
import PrismaOwner from "./prisma_repository/PrismaOwner.js";
import EncryptionService from "../services/EncryptionService.js";
import PrismaPet from "./prisma_repository/PrismaPet.js";
import PrismaPhoto from "./prisma_repository/PrismaPhoto.js";
import PrismaUser from "./prisma_repository/PrismaUser.js";
import { RepositoryContainer } from "./RepositoryContainer.js";

export default class PrismaContainer {
    private prisma;

    constructor() {
        this.prisma = prisma;
    }

    async start(retries = 10): Promise<void> {
        for (let i = 0; i < retries; i++) {
            try {
                await this.prisma.$connect();
                console.log("✅ Database connected");
                return;
            } catch (err) {
                console.log(`⏳ Waiting for database... (${i + 1}/${retries})`);
                await new Promise((res) => setTimeout(res, 2000));
            }
        }

        throw new Error("❌ Database not reachable after retries");
    }

    get(): RepositoryContainer {
        const encryptionKey: string | undefined = process.env.ENCRYPTION_KEY;
        const encryptionKeyId: string | undefined = process.env.ENCRYPTION_KEY_ID;

        if (!encryptionKey || !encryptionKeyId) throw new Error("Encryption parameters couldn't be resolved.");

        return {
            adoption: new PrismaAdoption(prisma),
            owner: new PrismaOwner(prisma, new EncryptionService(encryptionKey, encryptionKeyId)),
            pet: new PrismaPet(prisma),
            user: new PrismaUser(prisma),
            form_request: new PrismaFormRequest(prisma),
            form_response: new PrismaFormResponse(prisma),
            photo: new PrismaPhoto(prisma),
        };
    }
}
