import InterfaceFormRequestMapper from "../../interface_mapper/InterfaceFormRequestMapper.js";
import FormRequest from "../../../domain/entity/FormRequest.js";

export default class PrismaFormRequestMapper implements InterfaceFormRequestMapper {
    fromPersistence(raw: any): FormRequest {
        const formRequest = new FormRequest({
            id: raw.id,
            token: raw.token,
            formType: raw.formType,
            targetType: raw.targetType,
            targetId: raw.targetId,
            context: raw.context,
            status: raw.status,
            expiresAt: raw.expiresAt,
            createdAt: raw.createdAt,
        });
        return formRequest;
    }

    toPersistence(formRequest: FormRequest): any {
        const raw = formRequest.toObject();
        return {
            id: raw.id,
            token: raw.token,
            formType: raw.formType,
            targetType: raw.targetType,
            targetId: raw.targetId,
            context: raw.context,
            status: raw.status,
            expiresAt: raw.expiresAt,
            createdAt: raw.createdAt,
        };
    }
}
