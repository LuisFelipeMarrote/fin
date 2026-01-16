import prisma from "../../lib/prisma.js";

import PrismaAdoption from "./prisma_repository/PrismaAdoption.js";
import PrismaOwner from "./prisma_repository/PrismaOwner.js";
import PrismaPet from "./prisma_repository/PrismaPet.js";
import PrismaUser from "./prisma_repository/PrismaUser.js";

export default class PrismaContainer {
    private prisma;

    constructor() {
        this.prisma = prisma;
    }

    async start(retries = 10): Promise<void> {
        for (let i = 0; i < retries; i++) {
          try {
            await this.prisma.$connect()
            console.log("✅ Database connected")
            return
          } catch (err) {
            console.log(`⏳ Waiting for database... (${i + 1}/${retries})`)
            await new Promise(res => setTimeout(res, 2000))
          }
        }
      
        throw new Error("❌ Database not reachable after retries")
    }

    get() {
      return {
        adoption: new PrismaAdoption(prisma),
        owner: new PrismaOwner(prisma),
        pet: new PrismaPet(prisma),
        user: new PrismaUser(prisma),
      }
    }
}