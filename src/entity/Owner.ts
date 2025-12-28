import BaseEntity from "./BaseEntity.js";

export class PhoneNumber { 
    area_code: string;
    number: string;
    
    constructor(area_code: string, number: string) {
        this.area_code = area_code;
        this.number = number;
    }

    static create(area_code: string, number: string): PhoneNumber {
        const phoneNumber = new PhoneNumber(area_code, number);
        if (!phoneNumber.validate()) {
            throw new Error("Invalid phone number");
        }
        return phoneNumber;
    }

    public value() {
        return `${this.area_code} ${this.number}`
    }

    public validate(): boolean {
        const phoneRegex = /^\d+$/;
        return phoneRegex.test(this.number);
    }
}

type OwnerCreateDTO = {
    id?: string, 
    name: string, 
    phone_number: PhoneNumber, 
    address: string,
    additional_info?: string,
}

export class Owner extends BaseEntity {
    private name: string;
    private phone_number: PhoneNumber;
    private address: string;
    private additional_info?: string;
    
    constructor(input: OwnerCreateDTO) {
        super(input.id);
        this.name = input.name;
        this.phone_number = input.phone_number;
        this.address = input.address;
    }


    toObject(): any {
        return {
            id: this.getId(),
            name: this.name,
            phone_number: this.phone_number.value(),
            address: this.address,
            additional_info: this.additional_info,
        }
    }
}