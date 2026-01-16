import InterfaceAdoptionRepository from "../../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";
import Adoption from "../../domain/entity/Adoption.js";
import Pet from "../../domain/entity/Pet.js";

export class FindPetsToBeCastrated {
    private adoptionRepository: InterfaceAdoptionRepository;
    private petRepository: InterfacePetRepository;

    constructor(adoptionRepository: InterfaceAdoptionRepository, petRepository: InterfacePetRepository) {
        this.adoptionRepository = adoptionRepository;
        this.petRepository = petRepository;
    }

    // Find all pets that are adopted, but not castrated nor checked and return a list of them.
    // There will be cases where pet isn't castrated, but it was already checked/warned. Also a date limit 
    // was add, because if no attempt to check the adoption was made within certain window (1 year no 
    // knowledge behinde this), it's probable that it isn't going to happen.
    async execute(date?: Date): Promise<any[]> {
        const limit_date: Date = this.getDate(date);
        const adoptions: Adoption[] = await this.adoptionRepository.findUnchecked(limit_date);
        const adopted_pets: Pet[] = [];
        for (const adoption of adoptions) {
            const pet = await this.petRepository.findById(adoption.getPetId());
            if (pet) adopted_pets.push(pet);
        }
        const now = new Date();
        const pets: Pet[] = adopted_pets.filter((adopted_pet) => adopted_pet.needsToBeCastrated(now));
        return pets.map((pet) => pet.toObject());
    }

    getDate(date?: Date): Date {
        if (date) return date;
        const now = new Date();
        const one_year_ago: Date = new Date(now.setFullYear(now.getFullYear() - 1));
        return one_year_ago;
    }
}
