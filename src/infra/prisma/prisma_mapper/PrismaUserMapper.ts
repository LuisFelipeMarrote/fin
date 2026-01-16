import User from "../../../domain/entity/User.js";
import InterfaceUserMapper from "../../interface_mapper/InterfaceUserMapper.js";

export default class PrismaUserMapper implements InterfaceUserMapper {
    fromPersistence(raw: any): User {
        const user = new User({
            id: raw.id,
            name: raw.name,
            email: raw.email,
            password: raw.password,
            role: raw.role,
        })
        return user;
    }

    toPersistence(user: User): any {
        const raw = user.toObject(); 
        return {
            id: raw.id,
            name: raw.name,
            email: raw.email,
            password: raw.password, 
            role: raw.role,
        }
    }
    
}