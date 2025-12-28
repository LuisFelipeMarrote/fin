import { Pet } from "../../entity/Pet.js";

export default interface InterfaceMapperPet {
    fromPersistence(raw: any): Pet;
    toPersistence(pet: Pet): any; 
}