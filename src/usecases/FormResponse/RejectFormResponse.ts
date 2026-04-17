import FormResponse from "../../domain/entity/FormResponse.js";
import InterfaceFormResponseRepository from "../../infra/interface_repository/InterfaceFormResponseRepository.js";

export default class RejectFormResponse {
    constructor(

        private readonly formResponseRepository: InterfaceFormResponseRepository,
    ) {}

    async execute(formResponseId: string): Promise<any> {
        const formResponse: FormResponse | null = await this.formResponseRepository.findById(formResponseId);
        if (!formResponse) throw new Error("Couldn't find form response by id.");
        formResponse.rejected();
        await this.formResponseRepository.update(formResponse);
    }
}