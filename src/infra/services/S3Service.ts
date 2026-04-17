import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import PhotoStorageServiceInterface from "../interface_services/PhotoStorageServiceInterface.js";
import Photo from "../../domain/entity/Photo.js";
import CacheServiceInterface from "../interface_services/CacheServiceInterface.js";

export default class S3Service implements PhotoStorageServiceInterface {
    private s3Client: S3Client;
    private cacheService: CacheServiceInterface<string>;
    private bucketName: string;
    private region: string;
    private accessKeyId: string;
    private secretAccessKey: string;

    constructor(cacheService: CacheServiceInterface<string>) {
        if (
            !process.env.AWS_BUCKET_NAME ||
            !process.env.AWS_BUCKET_REGION ||
            !process.env.AWS_ACCESS_KEY ||
            !process.env.AWS_SECRET_ACCESS_KEY
        )
            throw new Error("Couldn't find information regarding AWS S3");
        this.cacheService = cacheService;
        this.bucketName = process.env.AWS_BUCKET_NAME;
        this.region = process.env.AWS_BUCKET_REGION;
        this.accessKeyId = process.env.AWS_ACCESS_KEY;
        this.secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

        this.s3Client = new S3Client({
            region: this.region,
            credentials: {
                accessKeyId: this.accessKeyId,
                secretAccessKey: this.secretAccessKey,
            },
        });
    }

    async save(buffer: Buffer, name: string, format: string): Promise<void> {
        const uploadParams = {
            Bucket: this.bucketName,
            Body: buffer,
            Key: name,
            ContentType: format,
            CacheControl: "max-age=600",
        };

        // Send the upload to S3
        await this.s3Client.send(new PutObjectCommand(uploadParams));
    }

    async get(name: string): Promise<string> {
        let url = await this.cacheService.get(name);
        if (url) return url;
        url = await getSignedUrl(
            this.s3Client,
            new GetObjectCommand({
                Bucket: this.bucketName,
                Key: name,
            }),
            { expiresIn: 600 } // seconds
        );
        await this.cacheService.set(name, url);
        return url;
    }

    // Receive a map of [resource_id, photo[]] and return an map of [resource_id, signed_url[]];
    async getByMappedPhotos(mapPhotos: Map<string, Photo[]>): Promise<Map<string, { id: string; url: string }[]>> {
        const result = new Map<string, { id: string; url: string }[]>();

        await Promise.all(
            Array.from(mapPhotos.entries()).map(async ([key, photos]) => {
                const idUrls = await Promise.all(
                    photos.map(async (photo) => {
                        return {
                            url: await this.get(photo.getName()),
                            id: photo.getId()!,
                        };
                    })
                );
                result.set(key, idUrls);
            })
        );

        return result;
    }

    async getByPhotos(photos: Photo[]): Promise<{ id: string; url: string }[]> {
        const idUrls = await Promise.all(
            photos.map(async (photo) => {
                return {
                    url: await this.get(photo.getName()),
                    id: photo.getId()!,
                };
            })
        );
        return idUrls;
    }

    async delete(name: string): Promise<void> {
        const deleteParams = {
            Bucket: this.bucketName,
            Key: name,
        };

        // Send the delete to S3
        await this.s3Client.send(new DeleteObjectCommand(deleteParams));
    }
}
