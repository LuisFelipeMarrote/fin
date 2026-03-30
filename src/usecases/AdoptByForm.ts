import InterfaceAdoptionRepository from "../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfacePetRepository from "../infra/interface_repository/InterfacePetRepository.js";
import InterfaceOwnerRepository from "../infra/interface_repository/InterfaceOwnerRepository.js";
import Adopt from "./Adoption/Adopt.js";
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
        const adopt = new Adopt(this.adoptionRepository, this.petRepository);
        await adopt.execute({
            owner_id: owner_id,
            pet_id: params.pet_id,
            new_name: params.new_name,
            date: params.date,
        });
    }
}
