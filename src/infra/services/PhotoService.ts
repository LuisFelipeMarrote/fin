import Photo from "../../domain/entity/Photo.js";
import PhotoStorageServiceInterface from "../interface_services/PhotoStorageServiceInterface.js";
import InterfacePhotoRepository from "../interface_repository/InterfacePhotoRepository.js";

export default class PhotoService {
    constructor(
        private readonly photoRepository: InterfacePhotoRepository,
        private readonly photoStorage: PhotoStorageServiceInterface
    ) {}

    async getMappedIdsUrls(ids: string[], type: string): Promise<Map<string, { id: string; url: string }[]>> {
        const mapPhotos: Map<string, Photo[]> = await this.photoRepository.getByIdsResources(ids, type);
        const mapUrls: Map<string, { id: string; url: string }[]> = await this.photoStorage.getByMappedPhotos(
            mapPhotos
        );
        return mapUrls;
    }

    async getUrls(id: string, type: string): Promise<{ id: string; url: string }[]> {
        const photos: Photo[] = await this.photoRepository.getByIdResource(id, type);
        const urls: { id: string; url: string }[] = await this.photoStorage.getByPhotos(photos);
        return urls;
    }
}
