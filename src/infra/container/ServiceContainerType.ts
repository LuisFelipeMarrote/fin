import CacheServiceInterface from "../interface_services/CacheServiceInterface.js";
import EncryptionServiceInterface from "../interface_services/EncryptionServiceInterface.js";
import HashServiceInterface from "../interface_services/HashServiceInterface.js";
import PhotoStorageServiceInterface from "../interface_services/PhotoStorageServiceInterface.js";
import FormResponseQueryService from "../services/FormResponseQueryService.js";
import PhotoService from "../services/PhotoService.js";

export type ServiceContainerType = {
    photoStorageService: PhotoStorageServiceInterface;
    cacheService: CacheServiceInterface<string>;
    encryptionService: EncryptionServiceInterface;
    hashService: HashServiceInterface;
    queryService: FormResponseQueryService;
    photoService: PhotoService;
};
