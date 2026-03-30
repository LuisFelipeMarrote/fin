import FormResponse from "../../domain/entity/FormResponse.js";
import InterfaceFormResponseRepository from "../../infra/interface_repository/InterfaceFormResponseRepository.js";

export default class ListReceivedFormResponses {
    constructor(private readonly formResponseRepository: InterfaceFormResponseRepository) {}

    async execute(): Promise<any[]> {
        const formResponses: FormResponse[] = await this.formResponseRepository.getByStatus("RECEIVED");
        return formResponses.map((formResponse) => formResponse.toObject());
    }
}
