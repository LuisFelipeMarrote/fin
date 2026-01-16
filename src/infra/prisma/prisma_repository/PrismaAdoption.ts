import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfaceMapperAdoption from "../../interface_mapper/InterfaceMapperAdoption.js";
import InterfaceAdoptionRepository from "../../interface_repository/InterfaceAdoptionRepository.js";
import PrismaAdoptionMapper from "../prisma_mapper/PrismaAdoptionMapper.js";
import Adoption from "../../../domain/entity/Adoption.js";

export default class PrismaAdoption implements InterfaceAdoptionRepository {
    private prisma;
    private mapper: InterfaceMapperAdoption;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
        this.mapper = new PrismaAdoptionMapper();
    }

    async save(adoption: Adoption): Promise<string> {
        const raw = this.mapper.toPersistence(adoption);
        const result = await this.prisma.adopt.create({
            data: raw,
        });
        return result.id;
    }

    findAll(): Promise<Adoption[]> {
        throw new Error("Method not implemented.");
    }

    findById(id: string): Promise<Adoption | null> {
        throw new Error("Method not implemented.");
    }

    async findByPetId(pet_id: string): Promise<Adoption | null> {
        const raw = await this.prisma.adopt.findUnique({
            where: {
                pet_id: pet_id,
            },
        });
        if (!raw) return null;
        const adoption = this.mapper.fromPersistence(raw);
        return adoption;
    }

    async findUnchecked(limit_date: Date): Promise<Adoption[]> {
        const results = await this.prisma.adopt.findMany({
            where: {
                check: false,
                date: {
                    gte: limit_date,
                },
            },
        });
        const adoptions: Adoption[] = results.map((result) => {
            return this.mapper.fromPersistence(result);
        });
        return adoptions;
    }

    update(adoption: Adoption): Promise<Adoption> {
        throw new Error("Method not implemented.");
    }

    async delete(id: string): Promise<any> {
        const result = await this.prisma.adopt.delete({
            where: {
                id: id,
            },
        });
        if (!result) throw new Error("Couldn't find adoption to delete");
        return;
    }
}
