import express, { Router } from "express";
import jwt from "jsonwebtoken";

import { RepositoryContainer } from "../prisma/RepositoryContainer.js";
import Login from "../../usecases/User/Login.js";
import User from "../../domain/entity/User.js";
import SaveFormResponse from "../../usecases/SaveFormResponse.js";
import FormRequestStatus from "../../usecases/FormRequestStatus.js";
import ProcessFormResponse from "../../usecases/ProcessFormResponse.js";
import HashService from "../services/HashService.js";

export default function GetPublicRouter(repositoryContainer: RepositoryContainer): Router {
    const public_router = express.Router();

    public_router.post("/login", async (req, res) => {
        try {
            const data = req.body;
            const login = new Login(repositoryContainer.user, new HashService());
            const user: User = await login.execute(data.email, data.password);

            const JWT_SECRET: string | undefined = process.env.JWT_SECRET;
            if (!JWT_SECRET) throw new Error("No secret defined.");
            const { password, role, ...user_data } = user.toObject();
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

    public_router.get("/form-request/:token", async (req, res) => {
        try {
            const formRequestStatus = new FormRequestStatus(repositoryContainer.form_request);
            const status = await formRequestStatus.execute(req.params.token);
            res.status(200).send(status);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /form-request: ${error}`);
        }
    });

    public_router.post("/adoption-form-response/:token", async (req, res) => {
        try {
            const token = req.params.token;
            const data = req.body;
            const saveFormResponse = new SaveFormResponse(
                repositoryContainer.form_request,
                repositoryContainer.form_response
            );

            // payload pode ser traduzido aqui
            const id: string = await saveFormResponse.execute({
                token: token,
                payload: data.payload,
                createdAt: new Date(),
            });

            console.log("ID: ", id);
            res.status(200).send("Your submission was saved and will be process.");

            const processFormResponse = new ProcessFormResponse(
                repositoryContainer.form_request,
                repositoryContainer.form_response,
                repositoryContainer.adoption,
                repositoryContainer.pet,
                repositoryContainer.owner
            );
            await processFormResponse.execute(id);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /adoption-form-response/${req.params.token}: ${error}`);
        }
    });

    return public_router;
}
