import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfaceOwnerRepository from "../../interface_repository/InterfaceOwnerRepository.js";
import InterfaceMapperOwner from "../../interface_mapper/InterfaceMapperOwner.js";
import EncryptionServiceInterface from "../../interface_services/EncryptionServiceInterface.js";
import PrismaOwnerMapper from "../prisma_mapper/PrismaOwnerMapper.js";
import Owner from "../../../domain/entity/Owner.js";

export default class PrismaOwner implements InterfaceOwnerRepository {
    private prisma;
    private mapper: InterfaceMapperOwner;
    private encryptionService: EncryptionServiceInterface;

    constructor(prisma: PrismaClient, encryptionService: EncryptionServiceInterface) {
        this.prisma = prisma;
        this.encryptionService = encryptionService;
        this.mapper = new PrismaOwnerMapper();
    }

    async save(owner: Owner): Promise<any> {
        const { person_id, ...raw } = this.mapper.toPersistence(owner);
        const encryptPersonIdData = this.encryptionService.encrypt(person_id);
        const raw_encrypted = {
            ...raw,
            personIdContent: encryptPersonIdData.content,
            personIdIv: encryptPersonIdData.iv,
            personIdTag: encryptPersonIdData.tag,
            personIdKeyId: encryptPersonIdData.key_id,
            personIdHash: this.encryptionService.HMAC(person_id),
        };
        const result = await this.prisma.owner.create({
            data: raw_encrypted,
        });
        return result.id;
    }

    findAll(): Promise<Owner[]> {
        throw new Error("Method not implemented.");
    }

    async findById(id: string): Promise<Owner | null> {
        const raw = await this.prisma.owner.findUnique({
            where: {
                id: id,
            },
        });
        if (!raw) return null;
        let { personIdContent, personIdIv, personIdTag, personIdKeyId, personIdHash, ...owner_info } = raw;
        const person_id = this.encryptionService.decrypt({
            content: personIdContent,
            iv: personIdIv,
            tag: personIdTag,
            key_id: personIdKeyId,
        });
        const final = {
            ...owner_info,
            person_id,
        };
        return this.mapper.fromPersistence(final);
    }

    async findByUnique(params: { email: string; person_id: string }): Promise<Owner | null> {
        const raw = await this.prisma.owner.findUnique({
            where: {
                email: params.email, // isso daqui é esquisito nao deveria buscar por email ou person_id
                personIdHash: this.encryptionService.HMAC(params.person_id), // deveria ser ou um ou outro. na minha cabeça
            },
        });
        if (!raw) return null;
        let { personIdContent, personIdIv, personIdTag, personIdKeyId, personIdHash, ...owner_info } = raw;
        const person_id = this.encryptionService.decrypt({
            content: personIdContent,
            iv: personIdIv,
            tag: personIdTag,
            key_id: personIdKeyId,
        });
        const final = {
            ...owner_info,
            person_id,
        };
        return this.mapper.fromPersistence(final);
    }

    async update(owner: Owner): Promise<Owner> {
        throw new Error("Method not implemented.");
    }

    async delete(id: string): Promise<any> {
        throw new Error("Method not implemented.");
    }
}
