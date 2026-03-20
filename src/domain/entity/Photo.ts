import BaseEntity from "./BaseEntity.js";

export default class Photo extends BaseEntity {
    private id_resource: string;
    private resource_name: string;
    private name: string;
    private date: Date;
    private format: string; //extention
    private height!: number; // the "!" reserved char tells ts compiler that it will be assigneed.
    private width!: number; // same

    constructor(input: {
        id?: string;
        id_resource: string;
        resource_name: string;
        name: string;
        date?: Date;
        format: string;
        height: number;
        width: number;
    }) {
        super(input.id);
        this.id_resource = input.id_resource;
        this.resource_name = input.resource_name;
        this.name = input.name;
        this.date = input.date ?? new Date();
        if (!this.allowFormat(input.format)) throw new Error("Invalid image format.");
        this.format = input.format;
        this.setSize(input.height, input.width);
    }

    private allowFormat(format: string): boolean {
        return true;
    }

    private validateProportions(height: number, width: number) {
        // if (height * 3 !== width * 2 || height * 4 !== width * 3)
        //     throw new Error("Image is out of the acceptable prorportions: 3:2 or 4:3.");
        // const min_width = 240,
        //     max_width = 1080;
        // if (min_width > width || width > max_width) throw new Error("Out of range width value");
        // const min_height = 160,
        //     max_height = 720;
        // if (min_height > height || height > max_height) throw new Error("Out of range height value");
    }

    private setSize(height: number, width: number): void {
        this.validateProportions(height, width);
        this.height = height;
        this.width = width;
    }

    getName(): string {
        return this.name;
    }

    resize(height: number, width: number): void {
        this.setSize(height, width);
        this.date = new Date();
    }

    toObject(): any {
        return {
            id: this.getId(),
            id_resource: this.id_resource,
            resource_name: this.resource_name,
            name: this.name,
            date: this.date,
            format: this.format,
            height: this.height,
            width: this.width,
        };
    }
}
