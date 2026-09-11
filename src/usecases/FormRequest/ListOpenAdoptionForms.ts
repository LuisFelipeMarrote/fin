import FormRequest from "../../domain/entity/FormRequest.js";
import InterfaceFormRequestRepository from "../../infra/interface_repository/InterfaceFormRequestRepository.js";

export default class ListOpenAdoptionForms {
    constructor(private readonly formRequestRepository: InterfaceFormRequestRepository) {}

    async execute(): Promise<any> {
        const formRequests: FormRequest[] = await this.formRequestRepository.findAllActive("adoption_term");
        // maybe it's a good time to update the formRequests that expired 
        const cleanedFormRequests = formRequests.filter((formRequest) => {
            if (formRequest.isActive()) return formRequest;
        });
        return cleanedFormRequests;
    }
}
