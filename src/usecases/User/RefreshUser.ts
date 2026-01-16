import InterfaceUserRepository from "../../infra/interface_repository/InterfaceUserRepository.js";
import User from "../../domain/entity/User.js";

export default class RefreshUser {
    constructor(private readonly userRepository: InterfaceUserRepository) {}

    async execute(id: string): Promise<User> {
        const user: User | null = await this.userRepository.findById(id);
        if (!user) throw new Error("Couldn't find user.");
        return user;
    }
}
