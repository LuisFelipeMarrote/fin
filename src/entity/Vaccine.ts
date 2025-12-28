export class Vaccine {  
    private name: string;
    private application_date: Date;
    private expiration_date?: Date;

    constructor(name: string, application_date: Date){
        this.name = name;
        this.application_date = application_date;
    };

    
}
