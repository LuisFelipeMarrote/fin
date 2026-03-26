import InterfacePhotoRepository from "../../infra/interface_repository/InterfacePhotoRepository.js";
import PhotoStorageServiceInterface from "../../infra/interface_services/PhotoStorageServiceInterface.js";
import Photo from "../../domain/entity/Photo.js";

export default class DeletePetPhoto {
    constructor(
        readonly photoStorageService: PhotoStorageServiceInterface,
        readonly photoRepository: InterfacePhotoRepository
    ) {}

    async execute(photo_name: string) {
        const photo: Photo | null = await this.photoRepository.getByName(photo_name)
        if(!photo) throw new Error("Couldn't find photo.");
        const photo_id: string = photo.getId()!;
        await Promise.all([this.photoStorageService.delete(photo_name), this.photoRepository.delete(photo_id)]); 
    }
}
