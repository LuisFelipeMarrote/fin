import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";
import Pet from "../../domain/entity/Pet.js";

export default class RegisterPet {
    constructor(private readonly petRepository: InterfacePetRepository) {}

    async execute(params: {
        name: string;
        castrated: boolean;
        gender?: string;
        health_issues?: string;
        birth?: Date;
    }): Promise<any> {
        const new_pet: Pet = new Pet({
            name: params.name,
            castrated: params.castrated,
            gender: params.gender,
            health_issues: params.health_issues,
            birth: params.birth,
        });
        console.log("new_pet: ", new_pet);
        console.log("new_pet: ", new Date(params.birth!).toISOString());
        const id = await this.petRepository.save(new_pet);
        if (!id) throw new Error("Couldn't persist pet.");
        new_pet.setId(id);
        return new_pet.toObject();
    }
}
