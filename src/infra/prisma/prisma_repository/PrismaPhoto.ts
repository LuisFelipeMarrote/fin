import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfacePhotoRepository from "../../interface_repository/InterfacePhotoRepository.js";
import InterfacePhotoMapper from "../../interface_mapper/InterfacePhotoMapper.js";
import PrismaPhotoMapper from "../prisma_mapper/PrismaPhotoMapper.js";
import Photo from "../../../domain/entity/Photo.js";

export default class PrismaPhoto implements InterfacePhotoRepository {
    private prisma;
    private mapper: InterfacePhotoMapper;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
        this.mapper = new PrismaPhotoMapper();
    }

    async save(photo: Photo): Promise<any> {
        const raw = this.mapper.toPersistence(photo);
        const result = await this.prisma.photo.create({
            data: raw,
        });
        return result.id;
    }

    async findById(id: string): Promise<Photo | null> {
        const raw = await this.prisma.photo.findUnique({
            where: {
                id: id,
            },
        });
        if (!raw) return null;
        const photo = this.mapper.fromPersistence(raw);
        return photo;
    }

    async getByIdsResources(ids_resources: string[], resource: string): Promise<Map<string, Photo[]>> {
        const raws = await this.prisma.photo.findMany({
            where: {
                resource_name: resource,
                id_resource: { in: ids_resources },
            },
        });

        const mapPhotos = new Map<string, Photo[]>();

        raws.forEach((raw) => {
            const key = raw.id_resource;

            if (!mapPhotos.has(key)) {
                mapPhotos.set(key, []);
            }

            mapPhotos.get(key)!.push(this.mapper.fromPersistence(raw)); // Adiciona o objeto ao array daquela key
        });

        return mapPhotos;
    }

    async getByIdResource(id_resource: string, resource: string): Promise<Photo[]> {
        const raws = await this.prisma.photo.findMany({
            where: {
                resource_name: resource,
                id_resource: id_resource,
            },
        });

        if (!raws) return [];

        const photos = raws.map((raw) => this.mapper.fromPersistence(raw));
        return photos;
    }

    async getByName(name: string): Promise<Photo | null> {
        const raw = await this.prisma.photo.findUnique({
            where: {
                name: name,
            },
        });
        if (!raw) return null;
        const photo: Photo = this.mapper.fromPersistence(raw);
        return photo;
    }

    async update(formResponse: Photo): Promise<Photo> {
        const raw = this.mapper.toPersistence(formResponse);
        const result = await this.prisma.photo.update({
            where: {
                id: raw.id,
            },
            data: raw,
        });

        return this.mapper.fromPersistence(result);
    }

    async delete(id: string): Promise<any> {
        const result = await this.prisma.photo.delete({
            where: {
                id: id,
            },
        });
        return;
    }
}
