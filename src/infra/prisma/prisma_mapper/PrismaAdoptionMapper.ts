import Adoption from "../../../domain/entity/Adoption.js";
import InterfaceMapperAdoption from "../../interface_mapper/InterfaceMapperAdoption.js";

export default class PrismaAdoptionMapper implements InterfaceMapperAdoption {
    fromPersistence(raw: any): Adoption {
        const adoption = new Adoption({
            id: raw.id,
            pet_id: raw.pet_id, 
            owner_id: raw.owner_id, 
            date: raw.date,
            agreement: raw.agreement,
            check: raw.check,
        })
        return adoption;
    }

    toPersistence(adoption: Adoption): any {
        const raw = adoption.toObject(); 
        return {
            id: raw.id,
            pet_id: raw.pet_id,
            owner_id: raw.owner_id,
            date: raw.date,
            agreement: raw.agreement,
            check: raw.check,
        }
    }
}