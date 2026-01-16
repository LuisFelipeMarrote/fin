import InterfaceUserRepository from "../../infra/interface_repository/InterfaceUserRepository.js";
import User from "../../domain/entity/User.js";

export default class RegisterUser {
    constructor(private readonly userRepository: InterfaceUserRepository) {}

    async execute(params: { name: string; email: string; password: string; role?: string }): Promise<any> {
        const user: User = new User({
            name: params.name,
            email: params.email,
            password: params.password,
            role: params.role,
        });
        const id = await this.userRepository.save(user);
        if (!id) throw new Error("Couldn't persist user.");
        return;
    }
}
