import InterfaceUserRepository from "../infra/interface_repository/InterfaceUserRepository.js";
import InterfaceFormRequestRepository from "../infra/interface_repository/InterfaceFormRequestRepository.js";
import InterfaceAdoptionRepository from "../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfacePetRepository from "../infra/interface_repository/InterfacePetRepository.js";
import { DeniedPermissionError, UserNotFoundError } from "../infra/errors/Errors.js";
import User from "../domain/entity/User.js";
import FormRequest from "../domain/entity/FormRequest.js";
import Adoption from "../domain/entity/Adoption.js";
import Pet from "../domain/entity/Pet.js";

export default class GenerateTokenForAdoptionFormRequest {
    constructor(
        private readonly userRepository: InterfaceUserRepository,
        private readonly formRequestRepository: InterfaceFormRequestRepository,
        private readonly adoptionRepository: InterfaceAdoptionRepository,
        private readonly petRepository: InterfacePetRepository
    ) {}

    async execute(params: { user_id: string; pet_id: string; expiresAt?: Date }): Promise<string> {
        // check user auth
        const user: User | null = await this.userRepository.findById(params.user_id);
        if (!user) throw new UserNotFoundError();
        this.authorize(user);
        /// check if pet isn't adopted already
        const pet: Pet | null = await this.petRepository.findById(params.pet_id);
        if (!pet) throw new Error("Couldn't find pet by id.");
        const adoption: Adoption | null = await this.adoptionRepository.findByPetId(params.pet_id);
        if (adoption) throw new Error("Can't generate a adoption form for a pet that is already adopted.");
        /// find if there is a form request that is active, so I don't need to create another one.
        const recentActiveFormsRequest: FormRequest[] = await this.formRequestRepository.findActiveFormsByTarget(
            "adoption_term",
            params.pet_id,
            "Pet"
        );
        const existentActiveToken: string | null = await this.getActiveToken(recentActiveFormsRequest);
        if (existentActiveToken) return existentActiveToken;
        /// create a form request, in case there wasn't any active still.
        const token = crypto.randomUUID(); // ta bom, nao quero fazer muita coisa so para usar essa lib
        const formRequest = new FormRequest({
            token: token,
            formType: "adoption_term",
            targetType: "Pet",
            targetId: params.pet_id,
            context: { pet: pet.displayInfo()},
            status: "ACTIVE",
            expiresAt: params.expiresAt,
            createdAt: new Date(),
        });

        const id: string = await this.formRequestRepository.save(formRequest);
        if (!id) throw new Error("Couldn't persist form request.");
        return token;
    }

    authorize(user: User): void {
        if (!user.canAccess(["admin"]))
            throw new DeniedPermissionError("User needs to be admin to generate form request.");
    }

    // recebe um array de forms existentes que estão ativos.
    // o array ta ordenado do mais recente para o mais antigo
    // se o primeiro elemento estiver valido, retornar ele.
    // caso o primeiro esteja expirado, entao ele e todos os outros estao.
    // atualizar isso.
    async getActiveToken(existentFormsRequest: FormRequest[]): Promise<string | null> {
        if (existentFormsRequest.length === 0) return null;
        const mostRecentFormRequest = existentFormsRequest[0];
        if (mostRecentFormRequest.isActive()) {
            return mostRecentFormRequest.getToken();
        }
        for (const existentFormRequest of existentFormsRequest) {
            await this.formRequestRepository.update(existentFormRequest); // vou fazer esse update, mas dps posso fazer um so para status.
        }
        return null;
    }
}
