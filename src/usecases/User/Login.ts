import InterfaceUserRepository from "../../infra/interface_repository/InterfaceUserRepository.js";
import User from "../../domain/entity/User.js";

export default class Login {
    constructor(private readonly userRepository: InterfaceUserRepository) {}

    async execute(email: string, password: string): Promise<User> {
        const user: User | null = await this.userRepository.find(email, password);
        if (!user) throw new Error("Couldn't find user.");
        return user;
    }
}
