import Pet from "../../domain/entity/Pet.js";
import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";

export class GetAllPets {
    private petRepository: InterfacePetRepository;

    constructor(petRepository: InterfacePetRepository) {
        this.petRepository = petRepository;
    }

    async execute(): Promise<any[]> {
        const array_data: any[] = await this.petRepository.findAll();
        const presented_pets: any[] = array_data.map((data) => {
            let { adopt: adopt_data, ...pet_data } = data;
            adopt_data = adopt_data
                ? {
                      adoption_id: adopt_data.id,
                      check: adopt_data.check,
                      agreement: adopt_data.agreement,
                      date: adopt_data.date,
                      owner_id: adopt_data.owner_id,
                  }
                : null;
            return {
                ...pet_data,
                adopt: adopt_data,
            };
        });
        return presented_pets;
    }
}
