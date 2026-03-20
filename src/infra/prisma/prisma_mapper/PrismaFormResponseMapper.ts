import InterfaceFormResponseMapper from "../../interface_mapper/InterfaceFormResponseMapper.js";
import FormResponse from "../../../domain/entity/FormResponse.js";

export default class PrismaFormResponseMapper implements InterfaceFormResponseMapper {
    fromPersistence(raw: any): FormResponse {
        const formResponse = new FormResponse({
            id: raw.id,
            formRequestId: raw.formRequestId,
            payload: raw.payload,
            status: raw.status,
            createdAt: raw.createdAt,
            ipAddress: raw.ipAddress,
            userAgent: raw.userAgent,
            errorMessage: raw.errorMessage,
            processedAt: raw.processedAt,
        });
        return formResponse;
    }

    toPersistence(formResponse: FormResponse): any {
        const object = formResponse.toObject();
        return {
            id: object.id,
            formRequestId: object.formRequestId,
            payload: object.payload,
            status: object.status,
            createdAt: object.createdAt,
            ipAddress: object.ipAddress,
            userAgent: object.userAgent,
            errorMessage: object.errorMessage,
            processedAt: object.processedAt,
        };
    }
}
