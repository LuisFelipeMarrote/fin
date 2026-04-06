import FormResponseQueryService from "../../infra/services/FormResponseQueryService.js";
import PhotoService from "../../infra/services/PhotoService.js";

export default class GetReceivedAdoptionFormResponses {
    constructor(
        private readonly formResponseQueryService: FormResponseQueryService,
        private readonly photoService: PhotoService
    ) {}

    async execute() {
        const raws: any[] = await this.formResponseQueryService.getAdoptionsFormsByStatus("RECEIVED");
        const pet_ids: string[] = raws.map((raw) => raw.formRequest.targetId);
        const mappedUrls = await this.photoService.getMappedIdsUrls(pet_ids, "pet");
        const data = raws.map((raw) => {
            return {
                id: raw.id,
                status: raw.status,
                payload: {
                    owner: {
                        name: raw.payload.name,
                        email: raw.payload.email,
                        phone: raw.payload.phone,
                        address: raw.payload.address,
                    },
                    pet: {
                        definitiveName: raw.payload.definitiveName,
                        name: raw.formRequest.context.pet.name,
                        photos: mappedUrls.get(raw.formRequest.targetId),
                    },
                },
            };
        });
        return data;
    }
}
