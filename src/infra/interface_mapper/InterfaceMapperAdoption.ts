import { Adoption } from "../../entity/Adoption.js";

export default interface InterfaceMapperAdoption {
    fromPersistence(raw: any): Adoption;
    toPersistence(adoption: Adoption): any; 
}