export default class EventLog {
    private id?: string;
    private action: string;
    private date: Date;
    private user_id: string;
    private status: string;
    private error_message?: string;

    constructor(action: string, status: string, user_id: string, date: Date = new Date()) {
        this.action = action;
        this.date = date;
        this.user_id = user_id;
        this.status = status;
    }

    setErrorMessage(error_message: string) {
        this.error_message = error_message;
    }
}
