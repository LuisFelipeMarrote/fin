import { Vaccine } from "./Vaccine.js";

type Gender = "male" | "female"

export type PetCreationDTO = {
    name: string;
    castrated?: boolean;
    gender?: string;
    health_issues?: string;
    birth?: Date;
    vaccines?: Vaccine[];
}

export class Pet { 
    private id?: string;
    private name: string;
    private castrated: boolean = false;
    private gender?: Gender;
    private health_issues?: string;
    private birth?: Date | string;
    private vaccines?: Vaccine[]; // vaccines


    constructor(input: {
        id?: string, 
        name: string, 
        castrated: boolean, 
        gender?: string,
        health_issues?: string,
        birth?: Date | string,
        vaccines?: Vaccine[],
     }) {
        this.id = input.id
        this.name = input.name;
        this.castrated = input.castrated;
        if(input.gender) this.gender = this.genderValidation(input.gender);
        this.health_issues = input.health_issues;
        this.birth = input.birth;
        this.vaccines = input.vaccines;
    }

    public genderValidation(input: string): Gender {
        const allowedGender = ["male", "female"];
        if(!allowedGender.includes(input)) throw new Error("Invalid gender assignment");
        return input as Gender;
    }

    toObject(): any {
        return {
            id: this.id,
            name: this.name,
            gender: this.gender?.toString(),
            health_issues: this.health_issues,
            castrated: this.castrated,
            birth: this.birth,
            vaccines: this.vaccines,
        }
    }
}

class PetMother extends Pet {
    private kids?: string[]; // kids' id
    private labor_day?: Date;
    
    constructor(input: any){
        super(input);
    }
}