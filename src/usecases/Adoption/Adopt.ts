import InterfaceAdoptionRepository from "../../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";
import Adoption from "../../domain/entity/Adoption.js";
import Pet from "../../domain/entity/Pet.js";

export default class Adopt {
    constructor(
        readonly adoptionRepository: InterfaceAdoptionRepository,
        readonly petRepository: InterfacePetRepository
    ) {}

    async execute(params: { owner_id: string; pet_id: string; new_name?: string; date?: Date }): Promise<void> {
        const registered_adoption: Adoption | null = await this.adoptionRepository.findByPetId(params.pet_id);
        if (registered_adoption) throw new Error("The pet already has an owner.");
        const new_adoption = new Adoption({
            pet_id: params.pet_id,
            owner_id: params.owner_id,
            date: params.date ?? new Date(),
        });
        await this.adoptionRepository.save(new_adoption);
        if (!params.new_name) return;
        const adopted_pet: Pet | null = await this.petRepository.findById(params.pet_id);
        if (!adopted_pet) throw new Error("Pet isn't persisted.");
        adopted_pet.setDefinitiveName(params.new_name);
        await this.petRepository.update(adopted_pet);
    }
}
