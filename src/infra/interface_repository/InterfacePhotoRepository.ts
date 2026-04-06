import Photo from "../../domain/entity/Photo.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfacePhotoRepository extends InterfaceBaseRepository<Photo> {
    getByIdsResources(ids_resources: string[], resource: string): Promise<Map<string, Photo[]>>;
    getByIdResource(id_resource: string, resource: string): Promise<Photo[]>;
    getByName(name: string): Promise<Photo | null>;
}
