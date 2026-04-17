import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfacePetRepository from "../../interface_repository/InterfacePetRepository.js";
import InterfacePetMapper from "../../interface_mapper/InterfacePetMapper.js";
import PrismaPetMapper from "../prisma_mapper/PrismaPetMapper.js";
import Pet from "../../../domain/entity/Pet.js";

export default class PrismaPet implements InterfacePetRepository {
    private prisma;
    private mapper: InterfacePetMapper;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
        this.mapper = new PrismaPetMapper();
    }

    async save(pet: Pet): Promise<any> {
        const raw = this.mapper.toPersistence(pet);
        const result = await this.prisma.pet.create({
            data: raw,
        });
        return result.id;
    }

    async findAll(currentPage: number, pageSize: number): Promise<any> {
        const skip = (currentPage - 1) * pageSize;

        const [results, count] = await this.prisma.$transaction([
            this.prisma.pet.findMany({
                include: {
                    adopt: true,
                },
                skip: skip,
                take: pageSize,
            }),
            this.prisma.pet.count(),
        ]);

        const pets: Pet[] = results.map((result) => {
            return this.mapper.fromPersistence(result);
        });

        return {
            data: pets,
            meta: {
                page: currentPage,
                pageSize: pageSize,
                total: count,
                totalPages: Math.ceil(count / pageSize),
            },
        };
    }

    async findById(id: string): Promise<Pet | null> {
        const raw = await this.prisma.pet.findUnique({
            where: {
                id: id,
            },
        });
        if (!raw) return null;
        const pet = this.mapper.fromPersistence(raw);
        return pet;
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
                include: {
                    adopt: true,
                },
                where,
                orderBy: {
                    id: "asc",
                },
                skip: skip,
                take: pageSize,
            }),
            this.prisma.pet.count({
                where,
            }),
        ]);

        const pets: Pet[] = results.map((result) => {
            return this.mapper.fromPersistence(result);
        });

        return {
            data: pets,
            meta: {
                page: currentPage,
                pageSize: pageSize,
                total: count,
                totalPages: Math.ceil(count / pageSize),
            },
        };
    }

    // page: 1, 2, 3, ...
    async findAllAvailable(currentPage: number, pageSize: number): Promise<any> {
        const skip = (currentPage - 1) * pageSize;
        const where = {
            adopt: {
                is: null,
            },
        };

        const [results, count] = await this.prisma.$transaction([
            this.prisma.pet.findMany({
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

        const pets: Pet[] = results.map((result) => {
            return this.mapper.fromPersistence(result);
        });

        return {
            data: pets,
            meta: {
                page: currentPage,
                pageSize: pageSize,
                total: count,
                totalPages: Math.ceil(count / pageSize),
            },
        };
    }

    async update(pet: Pet): Promise<Pet> {
        const raw = this.mapper.toPersistence(pet);
        const result = await this.prisma.pet.update({
            where: {
                id: pet.getId(),
            },
            data: raw,
        });

        return this.mapper.fromPersistence(result);
    }

    async delete(id: string): Promise<any> {
        const result = await this.prisma.pet.delete({
            where: {
                id: id,
            },
        });
        if (!result) throw new Error("Couldn't find pet to delete");
        return;
    }
}
