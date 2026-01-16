import Adoption from "../../domain/entity/Adoption.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfaceAdoptionRepository extends InterfaceBaseRepository<Adoption> {
    findAll(): Promise<Adoption[]>;
    findByPetId(pet_id: string): Promise<Adoption | null>;
    findUnchecked(limit_date: Date): Promise<Adoption[]>;
}
