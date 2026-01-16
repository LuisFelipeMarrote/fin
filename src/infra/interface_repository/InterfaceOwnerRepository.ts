import Owner from "../../domain/entity/Owner.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfaceOwnerRepository extends InterfaceBaseRepository<Owner> {
    findAll(): Promise<Owner[]>;
}
