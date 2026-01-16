import EventLog from "../../domain/entity/EventLog.js";
import InterfaceBaseRepository from "./InterfaceBaseRepository.js";

export default interface InterfaceEventLogRepository
    extends InterfaceBaseRepository<EventLog> {
    findAll(): EventLog[];
}
