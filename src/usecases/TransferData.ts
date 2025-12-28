import XLSX from "xlsx";
import { Pet } from "../entity/Pet.js";
import { Owner, PhoneNumber } from "../entity/Owner.js";
import { Adoption } from "../entity/Adoption.js";
import InterfacePetRepository from "../infra/interface_repository/InterfacePetRepository.js";
import InterfaceOwnerRepository from "../infra/interface_repository/InterfaceOwnerRepository.js";
import InterfaceAdoptionRepository from "../infra/interface_repository/InterfaceAdoptionRepository.js";

type xslxImport = {
    nome: string,
    adotante: string,
    data_adocao: number,
    telefone: string,
    endereco: string,
    resgate: string,
    saude: string,
    castracao: string,
    termo: string,
}

export default class TransferData {
    private petRepository: InterfacePetRepository;
    private ownerRepository: InterfaceOwnerRepository;
    private adoptionRepository: InterfaceAdoptionRepository;
    
    constructor(
        petRepository: InterfacePetRepository,
        ownerRepository: InterfaceOwnerRepository,
        adoptionRepository: InterfaceAdoptionRepository
    ) {
        this.petRepository = petRepository;
        this.ownerRepository = ownerRepository;
        this.adoptionRepository = adoptionRepository;
    }

    async execute() {
        try {
            const workbook = XLSX.readFile('/home/luisf/fin/Luis_gatos_2025.xlsx');
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const jsonData: xslxImport[] = XLSX.utils.sheet_to_json(worksheet);

            const parsed_data: any[] = jsonData.map((petXLSX: xslxImport) => {
                return {
                    "pet": new Pet({
                        name: petXLSX.nome,
                        castrated: petXLSX.castracao ? true : false,
                        health_issues: petXLSX.saude,
                    }), 
                    "owner": new Owner({
                        name: petXLSX.adotante,
                        phone_number: this.parsePhoneNumber(String(petXLSX.telefone)),
                        address: petXLSX.endereco,
                    }),
                    "date": this.parseAdoptionDate(petXLSX.data_adocao),
                }
            })

            for(let i = 0; i < parsed_data.length; i++) {
                const [pet_id, owner_id] = await Promise.all([
                    this.petRepository.save(parsed_data[i].pet),
                    this.ownerRepository.save(parsed_data[i].owner),                
                ])
                if(!parsed_data[i].date) continue;
                const adoption = new Adoption({
                    pet_id: pet_id, 
                    owner_id: owner_id, 
                    date: parsed_data[i].date,
                });
                await this.adoptionRepository.save(adoption);
            }
        } catch (error) {
            console.log(`ERROR TRANSFER EXCEL DATA: ${error}`)
            throw error;
        }
    }

    private parsePhoneNumber(telefone_raw: string): PhoneNumber {
        const telefone_filtered = telefone_raw.trim().replaceAll(" ", "").replaceAll("-", "")
        if(telefone_filtered.startsWith("(")) {
            let area_code = telefone_filtered.slice(1,3);
            let digits = telefone_filtered.slice(4,13);
            return new PhoneNumber(area_code, digits);
        }
        let area_code = telefone_filtered.slice(0,2);
        let digits = telefone_filtered.slice(2,11);
        return new PhoneNumber(area_code, digits);
    }

    private parseAdoptionDate(date_raw: string | number) {
        if(typeof date_raw === "number") {
            const parsed = XLSX.SSF.parse_date_code(date_raw);
            const date = new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d));
            return date
        } 
        if (typeof date_raw === "string") {
            const now = new Date()
            const date = new Date(Date.UTC(now.getUTCFullYear(), this.getMonthNumber(date_raw.toLowerCase()) - 1, now.getUTCDay()));
            return date
        } 
    }

    private getMonthNumber(value: string): number {
        const month_map = new Map([
            ["janeiro", 1],
            ["fevereiro", 2],
            ["março", 3],
            ["abril", 4],
            ["maio", 5],
            ["junho", 6],
            ["julho", 7],
            ["agosto", 8],
            ["setembro", 9],
            ["outubro", 10],
            ["novembro", 11],
            ["dezembro", 12],
        ])
        const month_number = month_map.get(value)
        if(!month_number) throw new Error("Invalid entry for month");
        return month_number;
    }
}