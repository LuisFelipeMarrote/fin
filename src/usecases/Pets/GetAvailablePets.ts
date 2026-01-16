import Pet from "../../domain/entity/Pet.js";
import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";

export default class GetAvailablePets {
    private petRepository: InterfacePetRepository;

    constructor(petRepository: InterfacePetRepository) {
        this.petRepository = petRepository;
    }

    async execute(): Promise<Pet[]> {
        const pets = await this.petRepository.findAllAvailable();
        return pets;
    }
}
