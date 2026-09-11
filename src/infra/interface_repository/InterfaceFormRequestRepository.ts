import InterfaceBaseRepository from "./InterfaceBaseRepository.js";
import FormRequest from "../../domain/entity/FormRequest.js";

export default interface InterfaceFormRequestRepository extends InterfaceBaseRepository<FormRequest> {
    findActiveFormsByTarget(form_type: string, target_id: string, target_type: string): Promise<FormRequest[]>;
    findByToken(token: string): Promise<FormRequest | null>;
    findAllActive(form_type: string): Promise<FormRequest[]>;
}
