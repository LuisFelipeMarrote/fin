import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfaceFormResponseRepository from "../../interface_repository/InterfaceFormResponseRepository.js";
import InterfaceFormResponseMapper from "../../interface_mapper/InterfaceFormResponseMapper.js";
import PrismaFormResponseMapper from "../prisma_mapper/PrismaFormResponseMapper.js";
import FormResponse from "../../../domain/entity/FormResponse.js";

export default class PrismaFormResponse implements InterfaceFormResponseRepository {
    private prisma;
    private mapper: InterfaceFormResponseMapper;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
        this.mapper = new PrismaFormResponseMapper();
    }

    async save(formResponse: FormResponse): Promise<any> {
        const raw = this.mapper.toPersistence(formResponse);
        const result = await this.prisma.formResponse.create({
            data: raw,
        });
        return result.id;
    }

    async findById(id: string): Promise<FormResponse | null> {
        const raw = await this.prisma.formResponse.findUnique({
            where: {
                id: id,
            },
        });
        if (!raw) return null;
        const formResponse = this.mapper.fromPersistence(raw);
        return formResponse;
    }

    async getByStatus(status: string): Promise<FormResponse[]> {
        const raws = await this.prisma.formResponse.findMany({
            where: {
                status: status,
            },
        });
        if (!raws) return [];
        const formResponses = raws.map((raw) => this.mapper.fromPersistence(raw));
        return formResponses;
    }

    async update(formResponse: FormResponse): Promise<FormResponse> {
        const raw = this.mapper.toPersistence(formResponse);
        const result = await this.prisma.formResponse.update({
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
