import { Adoption } from "../entity/Adoption.js";
import InterfaceAdoptionRepository from "../infra/interface_repository/InterfaceAdoptionRepository.js";

class Adopt {
    constructor(
        readonly adoptionRepository: InterfaceAdoptionRepository,
    ) {}

    async execute(owner_id: string, pet_id: string): Promise<void> {
        const registered_adoption = await this.adoptionRepository.findByPetId(pet_id);
        if(registered_adoption) throw new Error("The pet already has an owner.");
        const new_adoption = new Adoption({pet_id: pet_id, owner_id: owner_id, date: new Date()});
        await this.adoptionRepository.save(new_adoption);
    }
}