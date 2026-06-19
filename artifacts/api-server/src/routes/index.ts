import { Router, type IRouter } from "express";
import healthRouter from "./health";
import charactersRouter from "./characters";
import characterImagesRouter from "./character-images";
import promptsRouter from "./prompts";
import eventsRouter from "./events";
import relationshipsRouter from "./relationships";

const router: IRouter = Router();

router.use(healthRouter);
router.use(charactersRouter);
router.use(characterImagesRouter);
router.use(promptsRouter);
router.use(eventsRouter);
router.use(relationshipsRouter);

export default router;
