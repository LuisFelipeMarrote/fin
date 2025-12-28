import { Owner } from "../../entity/Owner.js";
import InterfaceMapperOwner from "../interface_mapper/InterfaceMapperOwner.js";

export default class PrismaMapperOwner implements InterfaceMapperOwner {
    fromPersistence(raw: any): Owner {
        throw new Error("Method not implemented.");
    }

    toPersistence(owner: Owner): any {
        const raw = owner.toObject(); 
        console.log("MAPPER OWNER: ", raw);
        return {
            id: raw.id,
            name: raw.name,
            phone: raw.phone_number,
            address: raw.address,
            additional_info: raw.additional_info,
        }
    }
    
}