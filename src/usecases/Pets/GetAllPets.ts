import Pet from "../../domain/entity/Pet.js";
import PhotoService from "../../infra/services/PhotoService.js";
import QueryService from "../../infra/services/QueryService.js";

export default class GetAllPets {
    constructor(private readonly queryService: QueryService, private readonly photoService: PhotoService) {}

    async execute(params: { currentPage: number; pageSize: number }): Promise<any> {
        let results: { data: Pet[]; meta: any } = await this.queryService.getPets(params.currentPage, params.pageSize);
        const ids = results.data.map((result: any) => result.id);
        const mappedIdsUrls = await this.photoService.getMappedIdsUrls(ids, "pet");
        results.data = results.data.map((result: any) => {
            return {
                ...result,
                photos: mappedIdsUrls.get(result.id),
            };
        });
        return results;
    }
}
