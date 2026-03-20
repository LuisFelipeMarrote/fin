import Photo from "../../domain/entity/Photo.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfacePhotoRepository extends InterfaceBaseRepository<Photo> {
    getAllByIds(ids: string[], resource: string): Promise<Map<string, Photo[]>>;
}
