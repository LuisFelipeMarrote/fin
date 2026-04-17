import PhotoService from "../../infra/services/PhotoService.js";
import QueryService from "../../infra/services/QueryService.js";

export default class GetAvailablePets {
    constructor(private readonly queryService: QueryService, private readonly photoService: PhotoService) {}

    async execute(params: { currentPage: number; pageSize: number }): Promise<any> {
        const results = await this.queryService.getAvailablePets(params.currentPage, params.pageSize);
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
