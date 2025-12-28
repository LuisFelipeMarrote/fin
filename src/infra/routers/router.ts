import express from "express";
import TransferData from "../../usecases/TransferData.js";
import PrismaPet from "../prisma_repository/PrismaPet.js";
import PrismaOwner from "../prisma_repository/PrismaOwner.js";
import PrismaAdoption from "../prisma_repository/PrismaAdoption.js";
import { GetAvailablePets } from "../../usecases/GetAvailablePets.js";

const router = express.Router();

router.get('/export', async (req, res) => {
    try {
        const etl = new TransferData(new PrismaPet(), new PrismaOwner(), new PrismaAdoption())
        await etl.execute();
        res.status(201).send('Updload complete.');
    } catch (error) {
        res.status(400).send(`Falha no etl: ${error}`);
    }
});

router.get('/available', async (req, res) => {
    try {
        const getAvailablePets = new GetAvailablePets(new PrismaPet())
        const pets = await getAvailablePets.execute();
        const presented_pets: any[] = pets.map((pet) => pet.toObject());
        res.status(200).send(presented_pets);
    } catch (error) {
        console.log(error);
        res.status(400).send(`Falha no /available: ${error}`);
    }
});

router.get('/adopted', async (req, res) => {
    try {
        const getAvailablePets = new GetAvailablePets(new PrismaPet())
        const pets = await getAvailablePets.execute();
        const presented_pets: any[] = pets.map((pet) => pet.toObject());
        res.status(200).send(presented_pets);
    } catch (error) {
        console.log(error);
        res.status(400).send(`Falha no /available: ${error}`);
    }
});


export default router;