import { Pet } from "../../entity/Pet.js";
import InterfaceMapperPet from "../interface_mapper/InterfaceMapperPet.js";

export default class PrismaMapperPet implements InterfaceMapperPet {
    fromPersistence(raw: any): Pet {
        const pet = new Pet({
            id: raw.id,
            name: raw.name,
            castrated: raw.castrated,
            gender: raw.gender,
            health_issues: raw.health_issues,
            birth: raw.birth,
        })
        return pet;
    }

    toPersistence(pet: Pet) {
        const raw = pet.toObject(); 
        return {
            id: raw.id,
            name: raw.name,
            gender: raw.gender , 
            healt_issues: raw.healt_issues,
            castrated: raw.castrated,
            birth: raw.birth,
        }
    }
    
}