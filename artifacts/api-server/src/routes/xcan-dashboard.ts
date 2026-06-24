import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  xcanChecklistTable,
  xcanGoalsTable,
  xcanJobsTable,
  xcanResourcesTable,
  xcanVaultTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// GET /dashboard/summary
router.get("/dashboard/summary", async (_req: Request, res: Response) => {
  const [checklist, goals, savedJobs, resources, vault] = await Promise.all([
    db.select().from(xcanChecklistTable),
    db.select().from(xcanGoalsTable),
    db.select().from(xcanJobsTable).where(eq(xcanJobsTable.saved, true)),
    db.select().from(xcanResourcesTable),
    db.select().from(xcanVaultTable),
  ]);

  const checklistTotal = checklist.length;
  const checklistCompleted = checklist.filter((c) => c.completed).length;
  const checklistProgress =
    checklistTotal === 0 ? 0 : Math.round((checklistCompleted / checklistTotal) * 100);

  const activeGoals = goals.filter((g) => g.status !== "completed").length;
  const completedGoals = goals.filter((g) => g.status === "completed").length;
  const averageGoalProgress =
    goals.length === 0
      ? 0
      : Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length);

  res.json({
    checklistTotal,
    checklistCompleted,
    checklistProgress,
    activeGoals,
    completedGoals,
    averageGoalProgress,
    savedJobs: savedJobs.length,
    totalResources: resources.length,
    vaultDocuments: vault.length,
  });
});

export default router;
