import PhoneNumber from "../value_objects/PhoneNumber.js";
import BaseEntity from "./BaseEntity.js";

export default class Owner extends BaseEntity {
    private name: string;
    private email: string;
    private person_id: string;
    private phone_number: PhoneNumber;
    private address: string;
    private additional_info?: string;

    constructor(params: {
        id?: string;
        name: string;
        email: string;
        person_id: string;
        phone_number: PhoneNumber;
        address: string;
        additional_info?: string;
    }) {
        super(params.id);
        this.name = params.name;
        this.email = params.email;
        this.person_id = params.person_id;
        this.phone_number = params.phone_number;
        this.address = params.address;
        this.additional_info = params.additional_info;
    }

    toObject(): any {
        return {
            id: this.getId(),
            name: this.name,
            email: this.email,
            person_id: this.person_id,
            phone_number: this.phone_number.value(),
            address: this.address,
            additional_info: this.additional_info,
        };
    }
}
