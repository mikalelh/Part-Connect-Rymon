import type { Express } from "express";
import { S3StorageService } from "./s3Storage";

export function registerS3Routes(app: Express): void {
  app.post("/api/uploads/request-url", async (req, res) => {
    try {
      const { name, size, contentType } = req.body;

      if (!name) {
        return res.status(400).json({
          error: "Missing required field: name",
        });
      }

      // Check for required AWS environment variables
      if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !process.env.AWS_S3_BUCKET) {
        console.error("AWS S3 not configured. Set AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_S3_BUCKET environment variables.");
        return res.status(500).json({ 
          error: "Image uploads not configured. Please set up AWS S3 credentials." 
        });
      }

      const s3Storage = new S3StorageService();
      const { uploadURL, objectPath } = await s3Storage.getUploadUrl(contentType);

      res.json({
        uploadURL,
        objectPath,
        metadata: { name, size, contentType },
      });
    } catch (error) {
      console.error("Error generating upload URL:", error);
      res.status(500).json({ error: "Failed to generate upload URL" });
    }
  });

  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      // Check for required AWS environment variables
      if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY || !process.env.AWS_S3_BUCKET) {
        return res.status(500).json({ 
          error: "Image storage not configured" 
        });
      }

      const s3Storage = new S3StorageService();
      await s3Storage.downloadObject(req.path, res);
    } catch (error) {
      console.error("Error serving object:", error);
      return res.status(404).json({ error: "Object not found" });
    }
  });
}
