import Owner from "../../../domain/entity/Owner.js";
import PhoneNumber from "../../../domain/value_objects/PhoneNumber.js";
import InterfaceMapperOwner from "../../interface_mapper/InterfaceMapperOwner.js";

export default class PrismaOwnerMapper implements InterfaceMapperOwner {
    fromPersistence(raw: any): Owner {
        const owner = new Owner({
            id: raw.id,
            name: raw.name,
            email: raw.email,
            person_id: raw.person_id,
            phone_number: PhoneNumber.parse(raw.phone),
            address: raw.address,
            additional_info: raw.additional_info,
        });
        return owner;
    }

    toPersistence(owner: Owner): any {
        const object = owner.toObject();
        return {
            id: object.id,
            name: object.name,
            email: object.email,
            person_id: object.person_id,
            phone: object.phone_number,
            address: object.address,
            additional_info: object.additional_info,
        };
    }
}
