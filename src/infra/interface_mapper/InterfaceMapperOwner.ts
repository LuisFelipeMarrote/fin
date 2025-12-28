import { Owner } from "../../entity/Owner.js";

export default interface InterfaceMapperOwner {
    fromPersistence(raw: any): Owner;
    toPersistence(owner: Owner): any; 
}