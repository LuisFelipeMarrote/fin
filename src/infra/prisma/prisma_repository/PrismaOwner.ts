import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfaceOwnerRepository from "../../interface_repository/InterfaceOwnerRepository.js";
import InterfaceMapperOwner from "../../interface_mapper/InterfaceMapperOwner.js";
import PrismaOwnerMapper from "../prisma_mapper/PrismaOwnerMapper.js";
import Owner from "../../../domain/entity/Owner.js";

export default class PrismaOwner implements InterfaceOwnerRepository {
    private prisma;
    private mapper: InterfaceMapperOwner;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
        this.mapper = new PrismaOwnerMapper();
    }

    async save(owner: Owner): Promise<any> {
        const raw = this.mapper.toPersistence(owner);
        const result = await this.prisma.owner.create({
            data: raw,
        });
        return result.id;
    }

    findAll(): Promise<Owner[]> {
        throw new Error("Method not implemented.");
    }

    findById(id: string): Promise<Owner | null> {
        throw new Error("Method not implemented.");
    }

    async findByUnique(params: { email?: string; person_id?: string }): Promise<Owner | null> {
        const raw = await this.prisma.owner.findUnique({
            where: {
                email: params.email,
                person_id: params.person_id,
            },
        });
        if (!raw) return null;
        return this.mapper.fromPersistence(raw);
    }

    async update(owner: Owner): Promise<Owner> {
        throw new Error("Method not implemented.");
    }

    async delete(id: string): Promise<any> {
        throw new Error("Method not implemented.");
    }
}
