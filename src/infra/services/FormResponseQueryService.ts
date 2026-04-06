import { PrismaClient } from "../../generated/prisma/client.js";

export default class FormResponseQueryService {
    private prisma;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
    }

    async getAdoptionsFormsByStatus(status: string): Promise<any[]> {
        const raws = await this.prisma.formResponse.findMany({
            select: {
                id: true,
                payload: true,
                status: true,
                formRequest: {
                    select: {
                        context: true,
                        targetId: true,
                    },
                },
            },
            where: {
                status: status,
                formRequest: {
                    formType: "adoption_term",
                    targetType: "Pet",
                },
            },
        });
        return raws;
    }
}
