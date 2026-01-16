export default class PhoneNumber {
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
        return `${this.area_code} ${this.number}`;
    }

    public validate(): boolean {
        const phoneRegex = /^\d+$/;
        return phoneRegex.test(this.number);
    }
}
