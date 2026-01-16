import Pet from "../../../domain/entity/Pet.js";
import InterfacePetMapper from "../../interface_mapper/InterfacePetMapper.js";

export default class PrismaPetMapper implements InterfacePetMapper {
    fromPersistence(raw: any): Pet {
        const pet = new Pet({
            id: raw.id,
            name: raw.name,
            castrated: raw.castrated,
            gender: raw.gender,
            health_issues: raw.health_issues,
            birth: raw.birth,
        });
        return pet;
    }

    toPersistence(pet: Pet) {
        const raw = pet.toObject();
        return {
            id: raw.id,
            name: raw.name,
            castrated: raw.castrated,
            gender: raw.gender ?? null,
            health_issues: raw.health_issues ?? null,
            birth: raw.birth ?? null,
        };
    }
}
