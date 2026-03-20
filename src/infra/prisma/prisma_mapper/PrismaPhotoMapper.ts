import InterfacePhotoMapper from "../../interface_mapper/InterfacePhotoMapper.js";
import Photo from "../../../domain/entity/Photo.js";

export default class PrismaPhotoMapper implements InterfacePhotoMapper {
    fromPersistence(raw: any): Photo {
        const photo = new Photo({
            id: raw.id,
            id_resource: raw.id_resource,
            resource_name: raw.resource_name,
            name: raw.name,
            date: raw.date,
            format: raw.format,
            height: raw.height,
            width: raw.width,
        });
        return photo;
    }

    toPersistence(photo: Photo): any {
        const object = photo.toObject();
        return {
            id: object.id,
            id_resource: object.id_resource,
            resource_name: object.resource_name,
            name: object.name,
            date: object.date,
            format: object.format,
            height: object.height,
            width: object.width,
        };
    }
}
