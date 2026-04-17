import BaseEntity from "./BaseEntity.js";

type FormType = "adoption_term" | "user";
type FormRequestStatus = "ACTIVE" | "EXPIRED" | "DISABLED" | "CONSUMED";

export default class FormRequest extends BaseEntity {
    private token: string;
    private formType: FormType;
    private targetType: string;
    private targetId: string;
    private context: any;
    private status: FormRequestStatus;
    private prevStatus: FormRequestStatus;
    private expiresAt: Date;
    private createdAt: Date;

    constructor(params: {
        id?: string;
        token: string;
        formType: string;
        targetType: string;
        targetId: string;
        context: any;
        status: string;
        expiresAt?: Date;
        createdAt?: Date;
    }) {
        super(params.id);
        this.token = params.token;
        this.formType = this.formTypeValidation(params.formType);
        this.targetType = params.targetType;
        this.targetId = params.targetId;
        this.context = params.context;
        const now = new Date();
        const tomorrow = new Date(new Date(now).setDate(now.getDate() + 1));
        this.expiresAt = params.expiresAt ?? tomorrow;
        this.createdAt = params.createdAt ?? now;
        const status = this.formRequestStatusValidation(params.status);
        this.prevStatus = status;
        if (this.expiresAt < now && status === "ACTIVE") {
            this.status = "EXPIRED";
        } else {
            this.status = status;
        }
    }

    consumed() {
        this.status = "CONSUMED";
    }

    getStatusAndContext(): { status: string; context: any } {
        let context = {};
        if (this.isActive()) context = this.context;
        return {
            status: this.status.toString(),
            context: context,
        };
    }

    isActive(): boolean {
        if (this.status === "ACTIVE") return true;
        return false;
    }

    justExpired() {
        if (this.status === "EXPIRED" && this.prevStatus === "ACTIVE") return true;
        return false;
    }

    getToken(): string {
        return this.token;
    }

    getFormType(): string {
        return this.formType;
    }

    getPurposeInfo(): {
        targetId: string;
        targetType: string;
        formType: string;
    } {
        return {
            targetId: this.targetId,
            targetType: this.targetType,
            formType: this.formType,
        };
    }

    private formTypeValidation(input: string): FormType {
        const allowedTypes = ["adoption_term", "user"];
        if (!allowedTypes.includes(input)) throw new Error("Invalid form type assignment");
        return input as FormType;
    }

    private formRequestStatusValidation(input: string): FormRequestStatus {
        const allowedTypes = ["ACTIVE", "EXPIRED", "DISABLED", "CONSUMED"];
        if (!allowedTypes.includes(input)) throw new Error("Invalid form request status type assignment");
        return input as FormRequestStatus;
    }

    toObject(): any {
        return {
            id: this.getId(),
            token: this.token,
            formType: this.formType.toString(),
            targetType: this.targetType,
            targetId: this.targetId,
            context: this.context,
            status: this.status,
            expiresAt: this.expiresAt,
            createdAt: this.createdAt,
        };
    }
}
