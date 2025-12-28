import { Adoption } from "../../entity/Adoption.js";


export default interface InterfaceAdoptionRepository {
    save(adoption: Adoption): any;
    findAll(): Adoption[];
    findById(id: string): Adoption;
    findByPetId(pet_id: string): Adoption | null;
    update(adoption: Adoption): Adoption;
    delete(id: string): any;
    
}