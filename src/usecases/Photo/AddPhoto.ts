import Photo from "../../domain/entity/Photo.js";
import InterfacePhotoRepository from "../../infra/interface_repository/InterfacePhotoRepository.js";
import PhotoStorageServiceInterface from "../../infra/interface_services/PhotoStorageServiceInterface.js";

export default class AddPhoto {
    constructor(
        readonly photoStorageService: PhotoStorageServiceInterface,
        readonly photoRepository: InterfacePhotoRepository
    ) {}

    async execute(
        resource: string,
        resource_id: string,
        buffer: Buffer,
        format: string,
        width: number,
        height: number
    ) {
        const name = crypto.randomUUID();

        const photo = new Photo({
            id_resource: resource_id,
            resource_name: resource,
            name: name,
            format: format,
            width: width,
            height: height,
        });

        const results = await Promise.all([
            this.photoStorageService.save(buffer, name, format),
            this.photoRepository.save(photo),
        ]); // works for now, but i think this leads up to some erros
        // if it can't upload to aws. not sure. i will test it and find out.
        const url = await this.photoStorageService.get(name);
        return {
            id: results[1],
            url: url,
        };
    }
}
