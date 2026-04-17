import { PrismaClient } from "../../generated/prisma/client.js";

export default class QueryService {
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

    async getPets(currentPage: number, pageSize: number): Promise<any> {
        const skip = (currentPage - 1) * pageSize;

        const [results, count] = await this.prisma.$transaction([
            this.prisma.pet.findMany({
                select: {
                    id: true,
                    name: true,
                    castrated: true,
                    gender: true,
                    birth: true,
                    adopt: {
                        select: {
                            id: true,
                            check: true,
                            agreement: true,
                        },
                    },
                },
                orderBy: {
                    id: "desc",
                },
                skip: skip,
                take: pageSize,
            }),
            this.prisma.pet.count(),
        ]);

        return {
            data: results,
            meta: {
                page: currentPage,
                pageSize: pageSize,
                total: count,
                totalPages: Math.ceil(count / pageSize),
            },
        };
    }

    async getAvailablePets(currentPage: number, pageSize: number): Promise<any> {
        const skip = (currentPage - 1) * pageSize;
        const where = {
            adopt: {
                is: null,
            },
        };

        const [results, count] = await this.prisma.$transaction([
            this.prisma.pet.findMany({
                select: {
                    id: true,
                    name: true,
                    castrated: true,
                    gender: true,
                    birth: true,
                },
                where,
                orderBy: {
                    id: "desc",
                },
                skip,
                take: pageSize,
            }),
            this.prisma.pet.count({
                where,
            }),
        ]);

        return {
            data: results,
            meta: {
                page: currentPage,
                pageSize: pageSize,
                total: count,
                totalPages: Math.ceil(count / pageSize),
            },
        };
    }

    private getFemaleOrUnknownGenderCondition(date: Date) {
        return {
            OR: [{ gender: "female" }, { gender: null }],
            birth: { lte: date },
        };
    }

    private getMaleGenderCondition(date: Date) {
        return {
            gender: "male",
            birth: { lte: date },
        };
    }

    async findUnchecked(currentPage: number, pageSize: number, limit_date: Date): Promise<any> {
        const now = new Date();
        const weekAhead: Date = new Date(now.setDate(now.getDate() + 7));

        const fiveMonthsAgo = new Date(new Date(weekAhead).setMonth(weekAhead.getMonth() - 5));
        const sixMonthsAgo = new Date(new Date(weekAhead).setMonth(weekAhead.getMonth() - 6));

        const skip = (currentPage - 1) * pageSize;
        const where = {
            castrated: false,
            adopt: {
                check: false,
                date: {
                    gte: limit_date,
                },
            },
            OR: [
                { birth: null },
                {
                    birth: { not: null }, // why?
                    OR: [
                        this.getFemaleOrUnknownGenderCondition(fiveMonthsAgo),
                        this.getMaleGenderCondition(sixMonthsAgo),
                    ],
                },
            ],
        };

        const [results, count] = await this.prisma.$transaction([
            this.prisma.pet.findMany({
                select: {
                    id: true,
                    name: true,
                    castrated: true,
                    gender: true,
                    birth: true,
                    adopt: {
                        select: {
                            id: true,
                            check: true,
                            agreement: true,
                        },
                    },
                },
                where,
                orderBy: {
                    id: "desc",
                },
                skip: skip,
                take: pageSize,
            }),
            this.prisma.pet.count({
                where,
            }),
        ]);

        return {
            data: results,
            meta: {
                page: currentPage,
                pageSize: pageSize,
                total: count,
                totalPages: Math.ceil(count / pageSize),
            },
        };
    }
}
