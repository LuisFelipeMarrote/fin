import InterfaceUserRepository from "../../infra/interface_repository/InterfaceUserRepository.js";
import User from "../../domain/entity/User.js";
import HashServiceInterface from "../../infra/interface_services/HashServiceInterface.js";

export default class Login {
    constructor(
        private readonly userRepository: InterfaceUserRepository,
        private readonly hashService: HashServiceInterface
    ) {}

    async execute(email: string, password: string): Promise<User> {
        const user: User | null = await this.userRepository.find(email);
        if (!user) throw new Error("Invalid credentials.");
        const isMatch: boolean = await this.hashService.verify(password, user?.getPassword());
        if (!isMatch) throw new Error("Invalid credentials.");
        return user;
    }
}
