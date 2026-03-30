import InterfaceBaseRepository from "./InterfaceBaseRepository.js";
import FormResponse from "../../domain/entity/FormResponse.js";

export default interface InterfaceFormResponseRepository extends InterfaceBaseRepository<FormResponse> {
    getByStatus(status: string): Promise<FormResponse[]>;
}
