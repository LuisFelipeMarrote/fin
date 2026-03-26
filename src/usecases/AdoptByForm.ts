import InterfaceAdoptionRepository from "../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfacePetRepository from "../infra/interface_repository/InterfacePetRepository.js";
import InterfaceOwnerRepository from "../infra/interface_repository/InterfaceOwnerRepository.js";
import Adoption from "../domain/entity/Adoption.js";
import Pet from "../domain/entity/Pet.js";
import Owner from "../domain/entity/Owner.js";
import PhoneNumber from "../domain/value_objects/PhoneNumber.js";

export default class AdoptByForm {
    constructor(
        private readonly adoptionRepository: InterfaceAdoptionRepository,
        private readonly petRepository: InterfacePetRepository,
        private readonly ownerRepository: InterfaceOwnerRepository
    ) {}

    async execute(params: {
        name: string;
        phone: string;
        email: string;
        address: string;
        person_id: string;
        pet_id: string;
        new_name?: string;
        date?: Date;
    }): Promise<void> {
        /// check if the pet is already adopted
        const registered_adoption = await this.adoptionRepository.findByPetId(params.pet_id);
        if (registered_adoption) throw new Error("The pet already has an owner.");
        /// create or update owner
        const registered_owner: Owner | null = await this.ownerRepository.findByUnique({
            email: params.email,
            person_id: params.person_id,
        });
        // isso ta bem esquisito
        let owner_id: string;
        if (!registered_owner) {
            const owner = new Owner({
                name: params.name,
                email: params.email,
                person_id: params.person_id,
                phone_number: PhoneNumber.parse(params.phone),
                address: params.address,
            });
            owner_id = await this.ownerRepository.save(owner);
        } else {
            // decidir oq fazer caso já existir o usuario, se eu vou deixar as informaçoes presentes ou atualizar
            // para as informações 
            owner_id = registered_owner.getId()!;
        }
        /// criar a adoção
        const new_adoption = new Adoption({
            pet_id: params.pet_id,
            owner_id: owner_id,
            date: params.date ?? new Date(),
        });
        await this.adoptionRepository.save(new_adoption);
        // if there is a definitve name, then update it.
        if (!params.new_name) return;
        const adopted_pet: Pet | null = await this.petRepository.findById(params.pet_id);
        if (!adopted_pet) throw new Error("Pet isn't persisted.");
        await this.petRepository.update(adopted_pet);
    }
}
