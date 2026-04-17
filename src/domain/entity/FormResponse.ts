import BaseEntity from "./BaseEntity.js";

type FormResponseStatus = "RECEIVED" | "PROCESSED" | "REJECTED" | "FAILED";

export default class FormResponse extends BaseEntity {
    private formRequestId: string;
    private payload: any;
    private status: FormResponseStatus;
    private createdAt: Date;
    private ipAddress?: string;
    private userAgent?: string;
    private errorMessage?: string;
    private processedAt?: Date;

    constructor(params: {
        id?: string;
        formRequestId: string;
        payload: any;
        status: string;
        createdAt?: Date;
        ipAddress?: string;
        userAgent?: string;
        errorMessage?: string;
        processedAt?: Date;
    }) {
        super(params.id);
        this.formRequestId = params.formRequestId;
        this.payload = params.payload;
        this.status = this.formResponseStatusValidation(params.status);
        this.createdAt = params.createdAt ?? new Date();
        this.ipAddress = params.ipAddress;
        this.userAgent = params.userAgent;
        this.errorMessage = params.errorMessage;
        this.processedAt = params.processedAt;
    }

    getStatus(): string {
        return this.status.toString();
    }

    isReceived(): boolean {
        if (this.status === "RECEIVED") return true;
        return false;
    }

    failed(error: any): void {
        if (this.status !== "RECEIVED") throw new Error("The form request is processed or failed"); // tem que ver isso, ta esquisito
        this.status = "FAILED";
        this.errorMessage = error;
    }

    processed(): void {
        if (this.status !== "RECEIVED") throw new Error("The form request is processed or failed");
        this.status = "PROCESSED";
    }

    rejected(): void {
        if (this.status !== "RECEIVED") throw new Error("The form request wasn't received");
        this.status = "REJECTED";
    }

    getPayload() {
        return this.payload;
    }

    getFormRequestId(): string {
        return this.formRequestId;
    }

    private formResponseStatusValidation(input: string): FormResponseStatus {
        const allowedTypes = ["RECEIVED", "PROCESSED", "FAILED", "REJECTED"];
        if (!allowedTypes.includes(input)) throw new Error("Invalid form response status type assignment");
        return input as FormResponseStatus;
    }

    toObject(): any {
        return {
            id: this.getId(),
            formRequestId: this.formRequestId,
            payload: this.payload,
            status: this.status.toString(),
            createdAt: this.createdAt,
            ipAddress: this.ipAddress,
            userAgent: this.userAgent,
            errorMessage: this.errorMessage,
            processedAt: this.processedAt,
        };
    }
}
