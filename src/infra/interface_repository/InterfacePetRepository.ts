import { Pet } from "../../entity/Pet.js";

export default interface InterfacePetRepository {
    save(pet: Pet): Promise<any>;
    findAll(): Pet[];
    findById(id: string): Pet;
    findAllAvailable(): Promise<Pet[]>;
    update(pet: Pet): any;
    delete(id: string): any;
}