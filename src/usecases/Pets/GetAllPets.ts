import Pet from "../../domain/entity/Pet.js";
import Photo from "../../domain/entity/Photo.js";
import InterfacePetRepository from "../../infra/interface_repository/InterfacePetRepository.js";
import InterfacePhotoRepository from "../../infra/interface_repository/InterfacePhotoRepository.js";
import PhotoStorageServiceInterface from "../../infra/interface_services/PhotoStorageServiceInterface.js";

export class GetAllPets {
    private petRepository: InterfacePetRepository;
    private photoRepository: InterfacePhotoRepository;
    private photoStorage: PhotoStorageServiceInterface;

    constructor(
        petRepository: InterfacePetRepository,
        photoRepository: InterfacePhotoRepository,
        photoStorage: PhotoStorageServiceInterface
    ) {
        this.petRepository = petRepository;
        this.photoRepository = photoRepository;
        this.photoStorage = photoStorage;
    }

    async execute(params: { currentPage: number; pageSize: number }): Promise<any> {
        let results: { data: Pet[]; meta: any } = await this.petRepository.findAll(params.currentPage, params.pageSize);
        const ids = results.data.map((pet: Pet) => pet.getId()!);
        const mapPhotos: Map<string, Photo[]> = await this.photoRepository.getAllByIds(ids, "pet");
        const mapUrls: Map<string, string[]> = await this.photoStorage.getByMappedPhotos(mapPhotos);
        results.data = results.data.map((pet: Pet) => {
            return {
                ...pet.toObject(),
                photos: mapUrls.get(pet.getId()!),
            };
        });
        return results;
    }
}
