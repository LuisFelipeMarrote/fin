import { Adoption } from "../../entity/Adoption.js";
import InterfaceMapperAdoption from "../interface_mapper/InterfaceMapperAdoption.js";

export default class PrismaMapperAdoption implements InterfaceMapperAdoption {
    fromPersistence(raw: any): Adoption {
        throw new Error("Method not implemented.");
    }

    toPersistence(adoption: Adoption): any {
        const raw = adoption.toObject(); 
        console.log("RAW IN ADOPTION MAPPER: ", raw);
        return {
            id: raw.id,
            pet_id: raw.pet_id,
            owner_id: raw.owner_id,
            date: raw.date,
            agreement: raw.agreement,
        }
    }
}