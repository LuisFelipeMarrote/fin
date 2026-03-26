import express, { Router } from "express";
import multer from "multer";
import sharp from "sharp";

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
import GenerateTokenForAdoptionFormRequest from "../../usecases/GenerateTokenForAdoptionFormRequest.js";
import { RepositoryContainer } from "../prisma/RepositoryContainer.js";
import AddPetPhoto from "../../usecases/Photo/AddPetPhoto.js";
import PhotoStorageServiceInterface from "../interface_services/PhotoStorageServiceInterface.js";
import S3Service from "../services/S3Service.js";
import RedisService from "../services/RedisService.js";
import HashService from "../services/HashService.js";
import DeletePetPhoto from "../../usecases/Photo/DeletePetPhoto.js";

// depois posso fazer um container para os serviços, para isso seria bom fazer uma interface para o redis, por enquanto é isso.
export default function GetProtectedRouter(
    repositoryContainer: RepositoryContainer,
    redisService: RedisService
): Router {
    const protected_router = express.Router();
    const upload_image = multer({
        storage: multer.memoryStorage(),
    });
    const upload = multer({
        storage: multer.memoryStorage(),
        limits: {
            fileSize: 15 * 1024 * 1024, // 15MB
        },
    });

    const photoStorage: PhotoStorageServiceInterface = new S3Service(redisService);

    protected_router.get("/me", async (req, res) => {
        try {
            const id = req.user.id;
            const refreshUser = new RefreshUser(repositoryContainer.user);
            const user = await refreshUser.execute(id);
            const { password, role, ...user_data } = user.toObject();
            res.status(200).send(user_data);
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
            const registerUser = new RegisterUser(repositoryContainer.user, new HashService());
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

    protected_router.get("/pets", async (req, res) => {
        try {
            const { page: query_page, pageSize: query_page_size } = req.query;
            let page: number = query_page ? Number(query_page) : 1;
            let pageSize: number = query_page_size ? Number(query_page_size) : 15;
            const getAllPets = new GetAllPets(repositoryContainer.pet, repositoryContainer.photo, photoStorage);
            const data: any = await getAllPets.execute({ currentPage: page, pageSize: pageSize });
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /pets: ${error}`);
        }
    });

    protected_router.get("/pets/available", async (req, res) => {
        try {
            const { page: query_page } = req.query;
            let page: number = query_page ? Number(query_page) : 1;
            let pageSize: number = 15;
            const getAvailablePets = new GetAvailablePets(
                repositoryContainer.pet,
                repositoryContainer.photo,
                photoStorage
            );
            const data = await getAvailablePets.execute({ currentPage: page, pageSize: pageSize });
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /pets/available: ${error}`);
        }
    });

    protected_router.get("/pets/needs-castration", async (req, res) => {
        try {
            const { date: query_date, page: query_page } = req.query;
            let date: Date | undefined;
            let page: number = query_page ? Number(query_page) : 1;
            let pageSize: number = 15;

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
                repositoryContainer.pet,
                repositoryContainer.photo,
                photoStorage
            );
            const data: any = await findPetsToBeCastrated.execute({
                currentPage: page,
                pageSize: pageSize,
                date: date,
            });
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /pets/unchecked-adoptions: ${error}`);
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

    protected_router.post("/adoption-form-request", async (req, res) => {
        try {
            const data = req.body;
            const generateTokenForAdoptionFormRequest = new GenerateTokenForAdoptionFormRequest(
                repositoryContainer.user,
                repositoryContainer.form_request,
                repositoryContainer.adoption,
                repositoryContainer.pet
            );
            const token = await generateTokenForAdoptionFormRequest.execute({
                user_id: req.user.id,
                pet_id: data.pet_id,
                expiresAt: data.expiresAt ? new Date(data.expiresAt) : data.expiresAt,
            });
            res.status(200).send(token);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /adoption-form-request: ${error}`);
        }
    });

    protected_router.post("/pets/:id/photo", upload_image.single("image"), async (req, res) => {
        try {
            const pet_id = req.params.id;
            if (!req.file) throw new Error("No image uploaded.");
            const addPetPhoto = new AddPetPhoto(photoStorage, repositoryContainer.photo);
            const metadata = await sharp(req.file.buffer).metadata();
            addPetPhoto.execute(
                req.file.buffer,
                req.file.mimetype,
                pet_id,
                metadata.autoOrient.width,
                metadata.autoOrient.height
            );
            res.status(200).send();
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /pets/:id/photo: ${error}`);
        }
    });

    protected_router.delete("/photos/:name", async (req, res) => {
        try {
            const { name: photo_name } = req.params;
            if (!req.file) throw new Error("No image uploaded.");
            const deletePetPhoto = new DeletePetPhoto(photoStorage, repositoryContainer.photo);
            await deletePetPhoto.execute(photo_name);
            res.status(204).send();
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no DELETE /photo:name: ${error}`);
        }
    });

    return protected_router;
}
