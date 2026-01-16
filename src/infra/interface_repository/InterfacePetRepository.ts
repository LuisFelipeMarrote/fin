import Pet from "../../domain/entity/Pet.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfacePetRepository extends InterfaceBaseRepository<Pet> {
    findAll(): Promise<Pet[]>;
    findAllAvailable(): Promise<Pet[]>;
}
