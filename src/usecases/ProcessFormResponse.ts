import InterfaceFormRequestRepository from "../infra/interface_repository/InterfaceFormRequestRepository.js";
import InterfaceFormResponseRepository from "../infra/interface_repository/InterfaceFormResponseRepository.js";
import InterfaceAdoptionRepository from "../infra/interface_repository/InterfaceAdoptionRepository.js";
import InterfacePetRepository from "../infra/interface_repository/InterfacePetRepository.js";
import InterfaceOwnerRepository from "../infra/interface_repository/InterfaceOwnerRepository.js";
import AdoptByForm from "./AdoptByForm.js";
import FormRequest from "../domain/entity/FormRequest.js";
import FormResponse from "../domain/entity/FormResponse.js";

export default class ProcessFormResponse {
    constructor(
        private readonly formRequestRepository: InterfaceFormRequestRepository,
        private readonly formResponseRepository: InterfaceFormResponseRepository,
        private readonly adoptionRepository: InterfaceAdoptionRepository,
        private readonly petRepository: InterfacePetRepository,
        private readonly ownerRepository: InterfaceOwnerRepository
    ) {}

    async execute(formResponseId: string): Promise<any> {
        const formResponse: FormResponse | null = await this.formResponseRepository.findById(formResponseId);
        if (!formResponse) throw new Error("Couldn't find form response by id.");
        try {
            const formResquest: FormRequest | null = await this.formRequestRepository.findById(
                formResponse.getFormRequestId()
            );
            if (!formResquest) throw new Error("Couldn't find form request by id.");
            if (!formResquest.isActive() && !formResponse.isReceived())
                throw new Error("Form request is no longer active or already processed.");
            /// mensagem ok
            const { targetId, targetType, formType } = formResquest.getPurposeInfo();
            /// adoption logic
            if (formType === "adoption_term" && targetType === "Pet") {
                const adoptByForm = new AdoptByForm(this.adoptionRepository, this.petRepository, this.ownerRepository);
                const data: {
                    name: string;
                    phone: string;
                    email: string;
                    address: string;
                    person_id: string;
                    new_name?: string;
                } = formResponse.getPayload(); // nao sei como vai estar o payload, talvez precisa mapear/traduzir.
                await adoptByForm.execute({ ...data, pet_id: targetId });
            }
            formResponse.processed();
        } catch (error) {
            formResponse.failed(error);
            // talvez um log, nao tenho certeza
        }
        await this.formResponseRepository.update(formResponse);
    }
}
