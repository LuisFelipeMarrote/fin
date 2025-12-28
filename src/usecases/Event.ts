import { EventLog } from "../entity/EventLog.js";
import InterfaceEventLogRepository from "../infra/interface_repository/InterfaceEventLogRepository.js";

export abstract class EventLoggin {
    private eventLogRepository: InterfaceEventLogRepository; 
    private event_description: string;
    constructor(
        eventLogRepository : InterfaceEventLogRepository,
        event_description: string,
    ) {
        this.eventLogRepository = eventLogRepository;
        this.event_description = event_description;
    }

    async execute(status: string, user_id: string, date?: Date, error?: Error): Promise<void> {
        const event_log = new EventLog(this.event_description, status, user_id, date);
        if(status === "fail" && error) {
            event_log.setErrorMessage(error.message);
        }
        await this.eventLogRepository.save(event_log);
    }
}

