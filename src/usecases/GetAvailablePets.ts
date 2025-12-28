import { Pet } from "../entity/Pet.js";
import InterfacePetRepository from "../infra/interface_repository/InterfacePetRepository.js";

export class GetAvailablePets {
    private petRepository: InterfacePetRepository;
    
    constructor(petRepository: InterfacePetRepository) {
        this.petRepository = petRepository;
    }

    async execute(): Promise<Pet[]> {
        const pets = await this.petRepository.findAllAvailable();
        
        return pets;
    }
}