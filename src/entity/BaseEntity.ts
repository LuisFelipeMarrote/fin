export default class BaseEntity {
    private id?: string;
    
    constructor(id?: string) {
        this.id = id;
    }

    public setId(id: string) {
        this.id = id;
    }

    getId(): string | undefined{
        return this.id;
    }

}