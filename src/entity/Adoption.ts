import BaseEntity from "./BaseEntity.js";

type CreateAdoptionDTO = {
    id?: string,
    pet_id: string, 
    owner_id: string, 
    date: Date,
    agreement?: boolean,
}

export class Adoption extends BaseEntity {
    private pet_id: string;
    private owner_id: string;
    private date: Date;
    private agreement: boolean;

    constructor(input: CreateAdoptionDTO) {
        super(input.id);
        this.pet_id = input.pet_id;
        this.owner_id = input.owner_id;
        this.date = input.date;
        this.agreement = input.agreement || false;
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
        }
    }
}