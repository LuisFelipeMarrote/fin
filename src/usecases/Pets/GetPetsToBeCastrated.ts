import PhotoService from "../../infra/services/PhotoService.js";
import QueryService from "../../infra/services/QueryService.js";

export default class GetPetsToBeCastrated {
    constructor(private readonly queryService: QueryService, private readonly photoService: PhotoService) {}

    // Find all pets that are adopted, but not castrated nor checked and return a list of them.
    // There will be cases where pet isn't castrated, but it was already checked (warned). Also a date limit
    // was add, because if no attempt to check the adoption was made within certain window (1 year, no
    // knowledge behind this), it's probable that it isn't going to happen.
    async execute(params: { currentPage: number; pageSize: number; date?: Date }): Promise<any> {
        const limit_date: Date = this.getLimitDate(params.date);
        const results: any = await this.queryService.findUnchecked(params.currentPage, params.pageSize, limit_date);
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

    getLimitDate(date?: Date): Date {
        if (date) return date;
        const now = new Date();
        const one_year_ago: Date = new Date(now.setFullYear(now.getFullYear() - 1));
        return one_year_ago;
    }
}
