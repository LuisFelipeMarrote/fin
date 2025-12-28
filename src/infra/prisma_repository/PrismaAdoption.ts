import { Adoption } from "../../entity/Adoption.js";
import prisma from "../../lib/prisma.js"
import InterfaceMapperAdoption from "../interface_mapper/InterfaceMapperAdoption.js";
import InterfaceAdoptionRepository from "../interface_repository/InterfaceAdoptionRepository.js";
import PrismaMapperAdoption from "../prisma_mapper/PrismaMapperAdoption.js";

export default class PrismaAdoption implements InterfaceAdoptionRepository {
    private prisma;
    private mapper: InterfaceMapperAdoption;

    constructor () {
        this.prisma = prisma;     
        this.mapper = new PrismaMapperAdoption();
    }

    async save(adoption: Adoption): Promise<string> {
        const raw = this.mapper.toPersistence(adoption);
        const result = await this.prisma.adopt.create({
            data: raw,
        })
        console.log("RESULT: ", result);
        return result.id;
    }

    findAll(): Adoption[] {
        throw new Error("Method not implemented.");
    }

    findById(id: string): Adoption {
        throw new Error("Method not implemented.");
    }
    
    findByPetId(pet_id: string): Adoption | null {
        throw new Error("Method not implemented.");
    }

    update(adoption: Adoption): Adoption {
        throw new Error("Method not implemented.");
    }

    delete(id: string) {
        throw new Error("Method not implemented.");
    }
}