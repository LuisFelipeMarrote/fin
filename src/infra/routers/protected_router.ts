import express, { Router } from "express";
import multer from "multer";

import TransferXLSXData from "../services/TransferXLSXData.js";
import GetAvailablePets from "../../usecases/Pets/GetAvailablePets.js";
import RefreshUser from "../../usecases/User/RefreshUser.js";
import RegisterUser from "../../usecases/User/RegisterUser.js";
import { GetAllPets } from "../../usecases/Pets/GetAllPets.js";
import { FindPetsToBeCastrated } from "../../usecases/Pets/FindPetsToBeCastrated.js";
import Adopt from "../../usecases/Adopt.js";
import { DeniedPermissionError } from "../errors/Errors.js";
import UpdatePet from "../../usecases/Pets/UpdatePet.js";
import DeletePet from "../../usecases/Pets/DeletePet.js";

export default function GetProtectedRouter(repositoryContainer: any): Router {
    const protected_router = express.Router();
    const upload = multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: 15 * 1024 * 1024, // 15MB
        },
    });

    protected_router.get("/me", async (req, res) => {
        try {
            const id = req.user.id;
            const refreshUser = new RefreshUser(repositoryContainer.user);
            const user = await refreshUser.execute(id);
            const { password, role, ...user_data } = user.toObject();
            res.status(201).send(user_data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /me: ${error}`);
        }
    });

    /**
     * Body: {
     *  name: string,
     *  email: string,
     *  password: string,
     *  role?: string,
     * }
     */
    protected_router.post("/user", async (req, res) => {
        try {
            const data = req.body;
            const registerUser = new RegisterUser(repositoryContainer.user);
            await registerUser.execute(data);
            res.status(201).send("User created sucessfully ");
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /user: ${error}`);
        }
    });

    protected_router.post("/export", upload.single("file"), async (req, res) => {
        try {
            if (!req.file?.buffer || !req.file?.mimetype) throw new Error("File wasn't uploaded correctly.");
            const transferData = new TransferXLSXData(
                repositoryContainer.user,
                repositoryContainer.pet,
                repositoryContainer.owner,
                repositoryContainer.adoption
            );
            await transferData.execute(req.user.id, req.file.buffer, req.file.mimetype, req.file.originalname);
            res.status(201).send("Updload complete.");
        } catch (error) {
            console.error("ERROR no POST /export: ", error);
            if (error instanceof DeniedPermissionError) res.status(403).send(`Falha no POST /export: ${error.message}`);
            else res.status(400).send(`Falha no POST /export: ${error}`);
        }
    });

    protected_router.get("/pets/available", async (req, res) => {
        try {
            const getAvailablePets = new GetAvailablePets(repositoryContainer.pet);
            const pets = await getAvailablePets.execute();
            const presented_pets: any[] = pets.map((pet) => pet.toObject());
            res.status(200).send(presented_pets);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no /available: ${error}`);
        }
    });

    protected_router.get("/pets", async (req, res) => {
        try {
            const getAllPets = new GetAllPets(repositoryContainer.pet);
            const data: any[] = await getAllPets.execute();
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no /available: ${error}`);
        }
    });

    protected_router.put("/pets/:id", async (req, res) => {
        try {
            const data = req.body;
            data.birth = data.birth ? new Date(data.birth) : undefined;
            const id = req.params.id;
            const updatePet = new UpdatePet(repositoryContainer.pet);
            const updated_pet: any = await updatePet.execute({
                id: id,
                ...data,
            });
            res.status(200).send(updated_pet);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no /pets/${req.params.id}: ${error}`);
        }
    });

    protected_router.delete("/pets/:id", async (req, res) => {
        try {
            const deletePet = new DeletePet(repositoryContainer.pet, repositoryContainer.adoption);
            await deletePet.execute(req.params.id);
            res.status(204).send();
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no /pets/${req.params.id}: ${error}`);
        }
    });

    protected_router.get("/pets/needs-castration", async (req, res) => {
        try {
            const { date: query_date } = req.query;
            let date: Date | undefined;
            if (query_date) {
                if (typeof query_date !== "string") {
                    return res.status(400).json({ error: "Invalid date parameter" });
                }

                const parsed = new Date(query_date);
                if (!parsed) {
                    return res.status(400).json({
                        error: "Invalid date format. Use YYYY-MM-DD",
                    });
                }

                date = parsed;
            }

            const findPetsToBeCastrated = new FindPetsToBeCastrated(
                repositoryContainer.adoption,
                repositoryContainer.pet
            );
            const data: any[] = await findPetsToBeCastrated.execute(date);
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /pets/unchecked-adoptions: ${error}`);
        }
    });

    protected_router.post("/adopt", async (req, res) => {
        try {
            const data = req.body;
            const adopt = new Adopt(repositoryContainer.adoption, repositoryContainer.pet);
            await adopt.execute({
                owner_id: data.owner_id,
                pet_id: data.pet_id,
                new_name: data.def_name,
                date: data.date,
            }); // talvez seja necessário alguma conversão de date.
            res.status(201).send();
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /adopt: ${error}`);
        }
    });

    return protected_router;
}
