import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfaceFormRequestRepository from "../../interface_repository/InterfaceFormRequestRepository.js";
import InterfaceFormRequestMapper from "../../interface_mapper/InterfaceFormRequestMapper.js";
import PrismaFormRequestMapper from "../prisma_mapper/PrismaFormRequestMapper.js";
import FormRequest from "../../../domain/entity/FormRequest.js";

export default class PrismaFormRequest implements InterfaceFormRequestRepository {
    private prisma;
    private mapper: InterfaceFormRequestMapper;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
        this.mapper = new PrismaFormRequestMapper();
    }

    async save(formRequest: FormRequest): Promise<any> {
        const raw = this.mapper.toPersistence(formRequest);
        const result = await this.prisma.formRequest.create({
            data: raw,
        });
        return result.id;
    }

    async findById(id: string): Promise<FormRequest | null> {
        const raw = await this.prisma.formRequest.findUnique({
            where: {
                id: id,
            },
        });
        if (!raw) return null;
        const formRequest = this.mapper.fromPersistence(raw);
        return formRequest;
    }

    async findActiveFormsByTarget(form_type: string, target_id: string, target_type: string): Promise<FormRequest[]> {
        const raws = await this.prisma.formRequest.findMany({
            where: {
                formType: form_type,
                targetId: target_id,
                targetType: target_type,
                status: "ACTIVE",
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        const formsRequest = raws.map((raw) => this.mapper.fromPersistence(raw));
        return formsRequest;
    }

    async findByToken(token: string): Promise<FormRequest | null> {
        const raw = await this.prisma.formRequest.findUnique({
            where: {
                token: token,
            },
        });
        if (!raw) return null;
        const formsRequest = this.mapper.fromPersistence(raw);
        return formsRequest;
    }

    async findAllActive(form_type: string): Promise<FormRequest[]> {
        const raws = await this.prisma.formRequest.findMany({
            where: {
                formType: form_type,
                status: "ACTIVE",
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        if (!raws) return [];
        const formRequests = raws.map((raw) => this.mapper.fromPersistence(raw));
        return formRequests;
    }

    async update(formRequest: FormRequest): Promise<FormRequest> {
        const raw = this.mapper.toPersistence(formRequest);
        const result = await this.prisma.formRequest.update({
            where: {
                id: raw.id,
            },
            data: raw,
        });

        return this.mapper.fromPersistence(result);
    }
    delete(id: string): Promise<any> {
        throw new Error("Method not implemented.");
    }
}
