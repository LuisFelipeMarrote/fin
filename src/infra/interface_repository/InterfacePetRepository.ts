import Pet from "../../domain/entity/Pet.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfacePetRepository extends InterfaceBaseRepository<Pet> {
    findAll(currentPage: number, pageSize: number): Promise<any>;
    findAllAvailable(currentPage: number, pageSize: number): Promise<any>;
    findUnchecked(currentPage: number, pageSize: number, limit_date: Date): Promise<any>;
}
