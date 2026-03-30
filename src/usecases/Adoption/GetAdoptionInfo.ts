import InterfaceAdoptionRepository from "../../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfaceOwnerRepository from "../../infra/interface_repository/InterfaceOwnerRepository.js";

import Adoption from "../../domain/entity/Adoption.js";
import Owner from "../../domain/entity/Owner.js";

export default class GetAdoptionInfo {
    constructor(
        readonly adoptionRepository: InterfaceAdoptionRepository,
        readonly ownerRepository: InterfaceOwnerRepository
    ) {}

    async execute(pet_id: string): Promise<any | null> {
        const adoption: Adoption | null = await this.adoptionRepository.findByPetId(pet_id);
        if (!adoption) return null; // The pet isn't adopted.
        const { owner_id: adoption_owner_id, pet_id: adoption_pet_id, ...adoption_info } = adoption.toObject();
        const owner: Owner | null = await this.ownerRepository.findById(adoption_owner_id);
        if (!owner) throw new Error("Couldn't find owner.");
        const owner_info = owner.toObject();
        return {
            adoption: adoption_info,
            owner: owner_info,
        };
    }
}
