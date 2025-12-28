import InterfaceAdoptionRepository from "../infra/interface_repository/InterfaceAdoptionRepository.js";

export class CheckAdoptionStatus {
    private adoptionRepository: InterfaceAdoptionRepository

    constructor(adoptionRepository: InterfaceAdoptionRepository) {
        this.adoptionRepository = adoptionRepository;
    }

    async execute(date?: Date) {
        const limit_date: Date = this.getDate(date);
        // const adoptions Adoption[] = await this.adoptionRepository.findAllOlderThanDate(limit_date);
        // notify the user.   
    }

    getDate(date?: Date): Date {
        if(date) return date;
        const now = new Date();
        const one_year_ago: Date = new Date(now.setFullYear(now.getFullYear() - 1));
        return one_year_ago;
    }

}