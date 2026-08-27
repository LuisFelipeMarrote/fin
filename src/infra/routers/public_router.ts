import express, { Router } from "express";
import jwt from "jsonwebtoken";

import { RepositoryContainerType } from "../container/RepositoryContainerType.js";
import { ServiceContainerType } from "../container/ServiceContainerType.js";
import Login from "../../usecases/User/Login.js";
import User from "../../domain/entity/User.js";
import SaveFormResponse from "../../usecases/FormResponse/SaveFormResponse.js";
import FormRequestStatus from "../../usecases/FormRequestStatus.js";

export default function GetPublicRouter(
    repositoryContainer: RepositoryContainerType,
    serviceContainer: ServiceContainerType
): Router {
    const public_router = express.Router();

    public_router.post("/login", async (req, res) => {
        try {
            const data = req.body;
            const login = new Login(repositoryContainer.user, serviceContainer.hashService);
            const user: User = await login.execute(data.email, data.password);

            const JWT_SECRET: string | undefined = process.env.JWT_SECRET;
            if (!JWT_SECRET) throw new Error("No secret defined.");
            const user_data = user.toObject();
            const token = jwt.sign({ id: user_data.id, role: user_data.role }, JWT_SECRET, { expiresIn: "1h" });

            res.cookie("token", token, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                maxAge: 3600000, // 1 hour
            });
            res.status(200).send(user_data);
        } catch (error) {
            res.status(400).send(`Falha no POST /login: ${error}`);
        }
    });

    public_router.get("/form-requests/:token", async (req, res) => {
        try {
            const formRequestStatus = new FormRequestStatus(
                repositoryContainer.form_request,
                serviceContainer.photoService
            );
            const status = await formRequestStatus.execute(req.params.token);
            res.status(200).send(status);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /form-requests/:token: ${error}`);
        }
    });

    public_router.post("/form-response/:token", async (req, res) => {
        try {
            const token = req.params.token;
            const data = req.body;
            const saveFormResponse = new SaveFormResponse(
                repositoryContainer.form_request,
                repositoryContainer.form_response,
                serviceContainer.encryptionService
            );

            const id: string = await saveFormResponse.execute({
                token: token,
                payload: data.payload,
                createdAt: new Date(),
            });

            res.status(200).send("Your submission was saved and will be reviewed.");
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /form-response/${req.params.token}: ${error}`);
        }
    });

    return public_router;
}
