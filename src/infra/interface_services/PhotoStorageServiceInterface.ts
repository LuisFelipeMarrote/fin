import Photo from "../../domain/entity/Photo.js";

export default interface PhotoStorageServiceInterface {
    save(buffer: Buffer, name: string, format: string): Promise<void>;
    get(name: string): Promise<string>;
    delete(name: string): Promise<void>;
    getByMappedPhotos(mapPhotos: Map<string, Photo[]>): Promise<Map<string, { id: string; url: string }[]>>;
    getByPhotos(photos: Photo[]): Promise<{ id: string; url: string }[]>;
}
