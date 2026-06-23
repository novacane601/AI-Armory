import { Router, type IRouter } from "express";
import healthRouter from "./health";
import charactersRouter from "./characters";
import characterImagesRouter from "./character-images";
import generateImageRouter from "./generate-image";
import describeImageRouter from "./describe-image";
import promptsRouter from "./prompts";
import eventsRouter from "./events";
import relationshipsRouter from "./relationships";
import voiceProfileRouter from "./voice-profile";
import storageRouter from "./storage";
import projectsRouter from "./projects";
import typesTagsRouter from "./types-tags";

const router: IRouter = Router();

router.use(healthRouter);
router.use(storageRouter);
router.use(projectsRouter);
router.use(typesTagsRouter);
router.use(charactersRouter);
router.use(generateImageRouter);
router.use(describeImageRouter);
router.use(characterImagesRouter);
router.use(promptsRouter);
router.use(eventsRouter);
router.use(relationshipsRouter);
router.use(voiceProfileRouter);

export default router;
