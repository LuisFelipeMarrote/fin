import express, { Router } from "express";
import jwt from "jsonwebtoken";

import Login from "../../usecases/User/Login.js";
import User from "../../domain/entity/User.js";

export default function GetPublicRouter(repositoryContainer: any): Router {

    const public_router = express.Router();

    public_router.post('/login', async (req, res) => {
        try {
            const data = req.body;
            const login = new Login(repositoryContainer.user)
            const user: User = await login.execute(data.email, data.password);

            const JWT_SECRET: string | undefined = process.env.JWT_SECRET;
            if(!JWT_SECRET) throw new Error("No secret defined.");
            const {password, role, ...user_data} = user.toObject();
            const token = jwt.sign({ ...user_data }, JWT_SECRET, { expiresIn: "1h" });

            res.cookie("token", token, {
                httpOnly: true,
                secure: true,
                sameSite: "none",
                maxAge: 3600000, // 1 hour
            });
            res.status(200).send(user_data);
        } catch (error) {
            res.status(400).send(`Falha no POST /login: ${error}`);
        }
    });

    return public_router;
}