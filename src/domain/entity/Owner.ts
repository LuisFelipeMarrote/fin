import PhoneNumber from "../value_objects/PhoneNumber.js";
import BaseEntity from "./BaseEntity.js";

type OwnerCreateDTO = {
    id?: string;
    name: string;
    phone_number: PhoneNumber;
    address: string;
    additional_info?: string;
};

export default class Owner extends BaseEntity {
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
        };
    }
}
