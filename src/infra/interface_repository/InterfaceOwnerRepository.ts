import { Owner } from "../../entity/Owner.js";

export default interface InterfaceOwnerRepository {
    save(owner: Owner): any;
    findAll(): Owner[];
    findById(id: string): Owner;
    update(owner: Owner): any;
    delete(id: string): any;
    
}