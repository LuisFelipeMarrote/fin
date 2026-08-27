import express, { Router } from "express";
import multer from "multer";
import sharp from "sharp";

import TransferXLSXData from "../services/TransferXLSXData.js";
import { RepositoryContainerType } from "../container/RepositoryContainerType.js";
import { ServiceContainerType } from "../container/ServiceContainerType.js";
import { DeniedPermissionError } from "../errors/Errors.js";
import GetAvailablePets from "../../usecases/Pets/GetAvailablePets.js";
import RefreshUser from "../../usecases/User/RefreshUser.js";
import RegisterUser from "../../usecases/User/RegisterUser.js";
import GetAllPets from "../../usecases/Pets/GetAllPets.js";
import Adopt from "../../usecases/Adoption/Adopt.js";
import UpdatePet from "../../usecases/Pets/UpdatePet.js";
import DeletePet from "../../usecases/Pets/DeletePet.js";
import GenerateTokenForAdoptionFormRequest from "../../usecases/GenerateTokenForAdoptionFormRequest.js";
import AddPhoto from "../../usecases/Photo/AddPhoto.js";
import DeletePetPhoto from "../../usecases/Photo/DeletePetPhoto.js";
import ProcessFormResponse from "../../usecases/FormResponse/ProcessFormResponse.js";
import RegisterPet from "../../usecases/Pets/RegisterPet.js";
import GetAdoptionInfo from "../../usecases/Adoption/GetAdoptionInfo.js";
import GetReceivedAdoptionFormResponses from "../../usecases/FormResponse/GetReceivedAdoptionFormResponses.js";
import GetPetsToBeCastrated from "../../usecases/Pets/GetPetsToBeCastrated.js";
import RejectFormResponse from "../../usecases/FormResponse/RejectFormResponse.js";
import ListOpenAdoptionForms from "../../usecases/FormRequest/ListOpenAdoptionForms.js";

// depois posso fazer um container para os serviços, para isso seria bom fazer uma interface para o redis, por enquanto é isso.
export default function GetProtectedRouter(
    repositoryContainer: RepositoryContainerType,
    serviceContainer: ServiceContainerType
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
            const registerUser = new RegisterUser(repositoryContainer.user, serviceContainer.hashService);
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

    /**
     * Body: {
     * name: string,
     * castrated: boolean,
     * gender?: string, //"male" or "female"
     * health_issues?: string,
     * birth?: Date,
     * }
     */

    protected_router.post("/pets", async (req, res) => {
        try {
            const payload = req.body;
            const registerPet = new RegisterPet(repositoryContainer.pet);
            const data: any = await registerPet.execute(payload);
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /pets: ${error}`);
        }
    });

    /**
     * Returns: [
     *  {
     *      id: string,
     *      name: string,
     *      castrated: boolean,
     *      gender: string,
     *      birth: Date | null,
     *      adopt: {
                id: string,
                check: boolean,
                agreement: boolean
            } | null
     *      photos?: string[]
     *  }
     * ]
     */
    protected_router.get("/pets", async (req, res) => {
        try {
            const { page: query_page, pageSize: query_page_size } = req.query;
            let page: number = query_page ? Number(query_page) : 1;
            let pageSize: number = query_page_size ? Number(query_page_size) : 15;
            const getAllPets = new GetAllPets(serviceContainer.queryService, serviceContainer.photoService);
            const data = await getAllPets.execute({ currentPage: page, pageSize: pageSize });
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /pets: ${error}`);
        }
    });

    /**
     * Returns: [
     *  {
     *      id: string,
     *      name: string,
     *      castrated: boolean,
     *      gender: string,
     *      birth?: Date,
     *      photos?: string[]
     *  }
     * ]
     */
    protected_router.get("/pets/available", async (req, res) => {
        try {
            const { page: query_page, pageSize: query_page_size } = req.query;
            let page: number = query_page ? Number(query_page) : 1;
            let pageSize: number = query_page_size ? Number(query_page_size) : 15;
            const getAvailablePets = new GetAvailablePets(serviceContainer.queryService, serviceContainer.photoService);
            const data = await getAvailablePets.execute({ currentPage: page, pageSize: pageSize });
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /pets/available: ${error}`);
        }
    });

    protected_router.get("/pets/needs-castration", async (req, res) => {
        try {
            const { date: query_date, page: query_page, pageSize: query_page_size } = req.query;
            let date: Date | undefined;
            let page: number = query_page ? Number(query_page) : 1;
            let pageSize: number = query_page_size ? Number(query_page_size) : 15;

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

            const getPetsToBeCastrated = new GetPetsToBeCastrated(
                serviceContainer.queryService,
                serviceContainer.photoService
            );
            const data: any = await getPetsToBeCastrated.execute({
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

    protected_router.post("/pets/:id/adopt", async (req, res) => {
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
            res.status(400).send(`Falha no POST /pets/:id/adopt: ${error}`);
        }
    });

    protected_router.get("/pets/:id/adoption", async (req, res) => {
        try {
            const pet_id = req.params.id;
            const getAdoptionInfo = new GetAdoptionInfo(repositoryContainer.adoption, repositoryContainer.owner);
            const data = await getAdoptionInfo.execute(pet_id);
            res.status(200).send(data);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /pets/:id/adoption: ${error}`);
        }
    });

    protected_router.post("/adoption-form-requests", async (req, res) => {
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

    protected_router.get("/adoption-form-requests/active", async (req, res) => {
        try {
            const listOpenAdoptionForms = new ListOpenAdoptionForms(repositoryContainer.form_request);
            const openAdoptionForms = await listOpenAdoptionForms.execute();
            res.status(200).send(openAdoptionForms);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /adoption-form-requests/active: ${error}`);
        }
    });

    protected_router.get("/form-responses/received", async (req, res) => {
        try {
            const getReceivedAdoptionFormResponses = new GetReceivedAdoptionFormResponses(
                serviceContainer.queryService,
                serviceContainer.photoService
            );
            const form_responses = await getReceivedAdoptionFormResponses.execute();
            res.status(200).send({ data: form_responses });
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no GET /form-responses/received: ${error}`);
        }
    });

    protected_router.post("/form-responses/:id/accept", async (req, res) => {
        try {
            const id = req.params.id;

            const processFormResponse = new ProcessFormResponse(
                repositoryContainer.form_request,
                repositoryContainer.form_response,
                repositoryContainer.adoption,
                repositoryContainer.pet,
                repositoryContainer.owner,
                serviceContainer.encryptionService
            );
            await processFormResponse.execute(id);
            res.status(201).send("The form response was processed sucessfully");
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /form-response/${req.params.id}/accept: ${error}`);
        }
    });

    protected_router.post("/form-responses/:id/reject", async (req, res) => {
        try {
            const id = req.params.id;

            const processFormResponse = new RejectFormResponse(repositoryContainer.form_response);
            await processFormResponse.execute(id);
            res.status(201).send("The form response was processed sucessfully");
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /form-response/${req.params.id}/reject: ${error}`);
        }
    });

    protected_router.post("/photos", upload_image.single("image"), async (req, res) => {
        try {
            const data = req.body;
            if (!req.file) throw new Error("No image uploaded.");
            const addPhoto = new AddPhoto(serviceContainer.photoStorageService, repositoryContainer.photo);
            const buffer = await sharp(req.file.buffer).resize({ width: 1024 }).toBuffer();
            const metadata = await sharp(buffer).metadata();

            const result = await addPhoto.execute(
                data.resource || "pet",
                data.resource_id,
                buffer,
                req.file.mimetype,
                metadata.autoOrient.width,
                metadata.autoOrient.height
            );
            res.status(200).send(result);
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no POST /pets/:id/photo: ${error}`);
        }
    });

    protected_router.delete("/photos/:id", async (req, res) => {
        try {
            const id = req.params.id;
            const deletePetPhoto = new DeletePetPhoto(serviceContainer.photoStorageService, repositoryContainer.photo);
            await deletePetPhoto.execute(id);
            res.status(204).send();
        } catch (error) {
            console.log(error);
            res.status(400).send(`Falha no DELETE /photo:name: ${error}`);
        }
    });

    return protected_router;
}
