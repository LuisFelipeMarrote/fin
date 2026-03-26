import Photo from "../../domain/entity/Photo.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfacePhotoRepository extends InterfaceBaseRepository<Photo> {
    getByIds(ids_resources: string[], resource: string): Promise<Map<string, Photo[]>>;
    getByName(name: string): Promise<Photo | null>;
}
