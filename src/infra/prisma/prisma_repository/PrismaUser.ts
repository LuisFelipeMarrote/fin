import { PrismaClient } from "../../../generated/prisma/client.js";
import InterfaceUserMapper from "../../interface_mapper/InterfaceUserMapper.js";
import InterfaceUserRepository from "../../interface_repository/InterfaceUserRepository.js";
import PrismaUserMapper from "../prisma_mapper/PrismaUserMapper.js";
import User from "../../../domain/entity/User.js";

export default class PrismaUser implements InterfaceUserRepository {
    private prisma;
    private mapper: InterfaceUserMapper;

    constructor(prisma: PrismaClient) {
        this.prisma = prisma;
        this.mapper = new PrismaUserMapper();
    }

    // tem que encriptar a senha.
    async save(user: User): Promise<any> {
        const raw = this.mapper.toPersistence(user);
        const result = await this.prisma.user.create({
            data: raw,
        });
        return result.id;
    }

    async find(email: string, password: string): Promise<User | null> {
        const raw = await this.prisma.user.findUnique({
            where: {
                email: email,
                password: password,
            },
        });
        if (!raw) return null;
        const user = this.mapper.fromPersistence(raw);
        return user;
    }

    async findById(id: string): Promise<User | null> {
        const raw = await this.prisma.user.findUnique({
            where: {
                id: id,
            },
        });
        if (!raw) return null;
        const user = this.mapper.fromPersistence(raw);
        return user;
    }
    update(user: User): Promise<User> {
        throw new Error("Method not implemented.");
    }
    delete(id: string): Promise<any> {
        throw new Error("Method not implemented.");
    }
}
