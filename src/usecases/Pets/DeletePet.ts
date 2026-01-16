import Adoption from "../../domain/entity/Adoption.js";
import InterfaceAdoptionRepository from "../../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";

export default class DeletePet {
    constructor(
        private readonly petRepository: InterfacePetRepository,
        private readonly adoptionRepository: InterfaceAdoptionRepository
    ) {}

    async execute(id: string): Promise<any> {
        const adoption: Adoption | null = await this.adoptionRepository.findByPetId(id);
        if (!adoption) return await this.petRepository.delete(id);

        const adoption_id: string | undefined = adoption.getId();
        if (!adoption_id) throw new Error("Adoption has an undefined id.");
        await this.adoptionRepository.delete(adoption_id);
        return await this.petRepository.delete(id);
    }
}
