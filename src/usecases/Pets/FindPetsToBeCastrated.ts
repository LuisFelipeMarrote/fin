import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";
import Pet from "../../domain/entity/Pet.js";
import Photo from "../../domain/entity/Photo.js";
import InterfacePhotoRepository from "../../infra/interface_repository/InterfacePhotoRepository.js";
import PhotoStorageServiceInterface from "../../infra/interface_services/PhotoStorageServiceInterface.js";

export class FindPetsToBeCastrated {
    constructor(
        private readonly petRepository: InterfacePetRepository,
        private readonly photoRepository: InterfacePhotoRepository,
        private readonly photoStorage: PhotoStorageServiceInterface
    ) {}

    // Find all pets that are adopted, but not castrated nor checked and return a list of them.
    // There will be cases where pet isn't castrated, but it was already checked/warned. Also a date limit
    // was add, because if no attempt to check the adoption was made within certain window (1 year, no
    // knowledge behind this), it's probable that it isn't going to happen.
    async execute(params: { currentPage: number; pageSize: number; date?: Date }): Promise<any> {
        const limit_date: Date = this.getLimitDate(params.date);
        const results: any = await this.petRepository.findUnchecked(params.currentPage, params.pageSize, limit_date);
        const ids = results.data.map((pet: Pet) => pet.getId());
        const mapPhotos: Map<string, Photo[]> = await this.photoRepository.getByIdsResources(ids, "pet");
        const mapUrls: Map<string, string[]> = await this.photoStorage.getByMappedPhotos(mapPhotos);
        results.data = results.data.map((pet: Pet) => {
            return {
                ...pet.toObject(),
                photos: mapUrls.get(pet.getId()!),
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
