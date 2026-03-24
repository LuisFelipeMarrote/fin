import InterfaceUserRepository from "../../infra/interface_repository/InterfaceUserRepository.js";
import User from "../../domain/entity/User.js";
import HashServiceInterface from "../../infra/interface_services/HashServiceInterface.js";

export default class RegisterUser {
    constructor(
        private readonly userRepository: InterfaceUserRepository,
        private readonly hashService: HashServiceInterface
    ) {}

    async execute(params: { name: string; email: string; password: string; role?: string }): Promise<any> {
        const hashedPassword: string = await this.hashService.hash(params.password);
        const user: User = new User({
            name: params.name,
            email: params.email,
            password: hashedPassword,
            role: params.role,
        });
        const id = await this.userRepository.save(user);
        if (!id) throw new Error("Couldn't persist user.");
        return;
    }
}
