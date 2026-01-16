import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";
import Pet from "../../domain/entity/Pet.js";

export default class UpdatePet {
    constructor(private readonly petRepository: InterfacePetRepository) {}

    async execute(params: {
        id: string;
        name: string;
        castrated: boolean;
        gender?: string;
        health_issues?: string;
        birth?: Date;
    }): Promise<any> {
        const pet: Pet = new Pet({
            id: params.id,
            name: params.name,
            castrated: params.castrated,
            gender: params.gender,
            health_issues: params.health_issues,
            birth: params.birth,
        });
        console.log(params.birth);
        console.log(params.birth instanceof Date);
        const data = pet.toObject();
        console.log(data);
        const updated_pet = await this.petRepository.update(pet);
        if (!updated_pet) throw new Error("Couldn't update pet.");
        return updated_pet.toObject();
    }
}
