import InterfacePhotoRepository from "../../infra/interface_repository/InterfacePhotoRepository.js";
import PhotoStorageServiceInterface from "../../infra/interface_services/PhotoStorageServiceInterface.js";
import Photo from "../../domain/entity/Photo.js";

export default class DeletePetPhoto {
    constructor(
        readonly photoStorageService: PhotoStorageServiceInterface,
        readonly photoRepository: InterfacePhotoRepository
    ) {}

    async execute(id: string) {
        const photo: Photo | null = await this.photoRepository.findById(id);
        if (!photo) throw new Error("Couldn't find the photo by id.");
        await Promise.all([this.photoStorageService.delete(photo.getName()), this.photoRepository.delete(id)]);
    }
}
