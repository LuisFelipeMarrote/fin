import InterfaceFormRequestRepository from "../../infra/interface_repository/InterfaceFormRequestRepository.js";
import InterfaceFormResponseRepository from "../../infra/interface_repository/InterfaceFormResponseRepository.js";
import FormRequest from "../../domain/entity/FormRequest.js";
import FormResponse from "../../domain/entity/FormResponse.js";
import EncryptionServiceInterface from "../../infra/interface_services/EncryptionServiceInterface.js";

type AdoptionResponsePayloadDTO = {
    name: string;
    phone: string;
    email: string;
    address: string;
    person_id: string;
    new_name: string;
};

// Vou chamar o processamento do form direto, porem pretendo criar uma
// pagina que pode autorizar ou recusar os requests
export default class SaveFormResponse {
    constructor(
        private readonly formRequestRepository: InterfaceFormRequestRepository,
        private readonly formResponseRepository: InterfaceFormResponseRepository, // isso daqui é feio, so to fazendo isso pq eu nao quero fazer um processo a parte ou // gerenciar uma fila para o processamento de formularios. isso daqui é errado, mas // vai resolver.
        private readonly EncryptionService: EncryptionServiceInterface
    ) {}

    async execute(params: {
        token: string;
        payload: any;
        ipAddress?: string;
        userAgent?: string;
        createdAt: Date;
    }): Promise<string> {
        const formRequest: FormRequest | null = await this.formRequestRepository.findByToken(params.token);
        if (!formRequest) throw new Error("No form request associatated with this token.");
        if (!formRequest.isActive()) throw new Error("Form requset is no longer active, no response allowed.");
        let payload = params.payload;
        if (formRequest.getFormType() == "adoption_term") {
            let { personId, fullAddress, definitiveName, ...rest_payload } = params.payload;
            payload = {
                enc_person_data: this.EncryptionService.encrypt(personId),
                address: fullAddress,
                new_name: definitiveName,
                ...rest_payload,
            };
        }
        const formRequestId: string = formRequest.getId()!;
        const formResponse = new FormResponse({
            formRequestId: formRequestId,
            payload: payload,
            status: "RECEIVED",
            createdAt: params.createdAt,
        });
        formRequest.consumed();
        const [, id] = await Promise.all([
            this.formRequestRepository.update(formRequest),
            this.formResponseRepository.save(formResponse),
        ]);
        return id;
    }
}
