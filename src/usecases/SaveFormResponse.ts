import InterfaceFormRequestRepository from "../infra/interface_repository/InterfaceFormRequestRepository.js";
import InterfaceFormResponseRepository from "../infra/interface_repository/InterfaceFormResponseRepository.js";
import FormRequest from "../domain/entity/FormRequest.js";
import FormResponse from "../domain/entity/FormResponse.js";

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
        private readonly formResponseRepository: InterfaceFormResponseRepository // isso daqui é feio, so to fazendo isso pq eu nao quero fazer um processo a parte ou // gerenciar uma fila para o processamento de formularios. isso daqui é errado, mas // vai resolver.
    ) {}

    async execute(params: {
        token: string;
        payload: any;
        ipAddress?: string;
        userAgent?: string;
        createdAt: Date;
    }): Promise<string> {
        const formResquest: FormRequest | null = await this.formRequestRepository.findByToken(params.token);
        if (!formResquest) throw new Error("No form request associatated with this token.");
        if (!formResquest.isActive()) throw new Error("Form requset is no longer active, no response allowed.");
        const formRequestId: string = formResquest.getId()!;
        const formResponse = new FormResponse({
            formRequestId: formRequestId,
            payload: params.payload,
            status: "RECEIVED",
            createdAt: params.createdAt,
        });
        formResquest.consumed();
        const [formRequest, id] = await Promise.all([
            this.formRequestRepository.update(formResquest),
            this.formResponseRepository.save(formResponse),
        ]);
        return id;
    }
}
