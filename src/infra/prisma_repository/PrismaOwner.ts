import prisma from "../../lib/prisma.js"
import InterfaceOwnerRepository from "../interface_repository/InterfaceOwnerRepository.js";
import InterfaceMapperOwner from "../interface_mapper/InterfaceMapperOwner.js";
import PrismaMapperOwner from "../prisma_mapper/PrismaMapperOwner.js";
import { Owner } from "../../entity/Owner.js";

export default class PrismaOwner implements InterfaceOwnerRepository {
    private prisma;
    private mapper: InterfaceMapperOwner = new PrismaMapperOwner();

    constructor () {
        this.prisma = prisma;     
    }
    async save(owner: Owner): Promise<any> {
        const raw = this.mapper.toPersistence(owner);
        const result = await this.prisma.owner.create({
            data: raw
        })
        console.log("RESULT: ", result);
        return result.id;
    }

    findAll(): Owner[] {
        throw new Error("Method not implemented.");
    }

    findById(id: string): Owner {
        throw new Error("Method not implemented.");
    }

    async update(owner: Owner) {
        throw new Error("Method not implemented.");
    }

    async delete(id: string) {
        throw new Error("Method not implemented.");
    }


}