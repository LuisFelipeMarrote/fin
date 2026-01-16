import BaseEntity from "./BaseEntity.js";

export default class Adoption extends BaseEntity {
    private pet_id: string;
    private owner_id: string;
    private date: Date;
    private agreement: boolean;
    private check: boolean;

    constructor(params: {
        id?: string;
        pet_id: string;
        owner_id: string;
        date: Date;
        agreement?: boolean;
        check?: boolean;
    }) {
        super(params.id);
        this.pet_id = params.pet_id;
        this.owner_id = params.owner_id;
        this.date = params.date;
        this.agreement = params.agreement || false;
        if (params.agreement === false && params.check === true)
            throw new Error("If the check was completed, then it must have an agreement");
        this.check = params.check || false;
    }

    getPetId(): string {
        return this.pet_id;
    }

    agreementDone() {
        this.agreement = true;
    }

    toObject(): any {
        return {
            id: this.getId(),
            pet_id: this.pet_id,
            owner_id: this.owner_id,
            date: this.date,
            agreement: this.agreement,
            check: this.check,
        };
    }
}
