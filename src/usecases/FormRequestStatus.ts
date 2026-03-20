import InterfaceFormRequestRepository from "../infra/interface_repository/InterfaceFormRequestRepository.js";
import FormRequest from "../domain/entity/FormRequest.js";

export default class FormRequestStatus {
    constructor(private readonly formRequestRepository: InterfaceFormRequestRepository) {}

    async execute(token: string): Promise<any> {
        const formRequest: FormRequest | null = await this.formRequestRepository.findByToken(token);
        if (!formRequest) throw new Error("Invalid token.");
        if (formRequest.justExpired()) {
            await this.formRequestRepository.update(formRequest);
        }
        return { form_status: formRequest.getStatus() };
    }
}
