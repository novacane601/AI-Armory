import { Router, type IRouter } from "express";
import { DescribeImageBody } from "@workspace/api-zod";
import { describeImageAppearance } from "@workspace/integrations-gemini-ai/vision";
import { ObjectStorageService } from "../lib/objectStorage";

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();

router.post("/images/describe", async (req, res) => {
  const body = DescribeImageBody.safeParse(req.body);
  if (!body.success || !body.data.imageUrl.trim()) {
    res.status(400).json({ error: "An image URL is required" });
    return;
  }

  try {
    const image = await objectStorageService.readImageBytes(body.data.imageUrl.trim());
    const description = await describeImageAppearance({
      b64_json: image.buffer.toString("base64"),
      mimeType: image.contentType,
    });

    if (!description) {
      res.status(502).json({ error: "Could not generate a description for this image. Please try another image." });
      return;
    }

    res.status(200).json({ description });
  } catch (error) {
    req.log.error({ err: error }, "Error describing image");
    res.status(500).json({ error: "Failed to analyze image. Please try again." });
  }
});

export default router;
