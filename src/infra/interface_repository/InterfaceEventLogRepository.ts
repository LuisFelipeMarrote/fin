import { EventLog } from "../../entity/EventLog.js";


export default interface InterfaceEventLogRepository {
    save(eventLog: EventLog): any;
    findAll(): EventLog[];
    findById(id: string): EventLog;
    update(eventLog: EventLog): EventLog;
    // delete(id: string): any;
}