import prisma from "../../lib/prisma.js"
import { Pet } from "../../entity/Pet.js";
import InterfacePetRepository from "../interface_repository/InterfacePetRepository.js";
import InterfaceMapperPet from "../interface_mapper/InterfaceMapperPet.js";
import PrismaMapperPet from "../prisma_mapper/PrismaMapperPet.js";

export default class PrismaPet implements InterfacePetRepository {
    private prisma;
    private mapper: InterfaceMapperPet = new PrismaMapperPet();

    constructor () {
        this.prisma = prisma;     
    }
    
    async save(pet: Pet): Promise<any> {
        const raw = this.mapper.toPersistence(pet);
        const result = await this.prisma.pet.create({
            data: raw
        })
        console.log("RESULT: ", result);
        return result.id;
    }
    
    findAll(): Pet[] {
        throw new Error("Method not implemented.");
    }
    findById(id: string): Pet {
        throw new Error("Method not implemented.");
    }

    async findAllAvailable(): Promise<Pet[]> {
        const results = await this.prisma.pet.findMany({
            where: {
                adopt: {
                    is: null        
                }
            }
        })

        const pets: Pet[] = results.map((result) => {
            return this.mapper.fromPersistence(result)
        }) 

        return pets;
    }

    update(pet: Pet) {
        throw new Error("Method not implemented.");
    }
    delete(id: string) {
        throw new Error("Method not implemented.");
    }

}