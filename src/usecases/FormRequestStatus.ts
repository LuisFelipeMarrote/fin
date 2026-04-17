import InterfaceFormRequestRepository from "../infra/interface_repository/InterfaceFormRequestRepository.js";
import FormRequest from "../domain/entity/FormRequest.js";
import PhotoService from "../infra/services/PhotoService.js";

export default class FormRequestStatus {
    constructor(
        private readonly formRequestRepository: InterfaceFormRequestRepository,
        private readonly photoService: PhotoService
    ) {}

    async execute(token: string): Promise<any> {
        const formRequest: FormRequest | null = await this.formRequestRepository.findByToken(token);
        if (!formRequest) throw new Error("Token not found.");
        if (formRequest.justExpired()) {
            await this.formRequestRepository.update(formRequest);
        }
        const form_info = formRequest.getPurposeInfo();
        let statusAndContext = formRequest.getStatusAndContext();
        if (form_info.formType == "adoption_term" && statusAndContext.context.pet != null) {
            const urls = await this.photoService.getUrls(form_info.targetId, form_info.targetType);
            statusAndContext.context.pet.photo = urls[0]; // feio de mais, mas vamo bora titio
        }

        return statusAndContext;
    }
}
