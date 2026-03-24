import User from "../../domain/entity/User.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfaceUserRepository extends InterfaceBaseRepository<User> {
    find(email: string): Promise<User | null>;
}
