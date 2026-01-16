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

    async findAll(): Promise<any[]> {
        const results = await this.prisma.pet.findMany({
            include: {
                adopt: true,
            },
        });

        return results;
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

    async findAllAvailable(): Promise<Pet[]> {
        const results = await this.prisma.pet.findMany({
            where: {
                adopt: {
                    is: null,
                },
            },
        });
        const pets: Pet[] = results.map((result) => {
            return this.mapper.fromPersistence(result);
        });
        return pets;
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
