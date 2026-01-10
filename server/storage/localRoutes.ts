import type { Express, Request, Response, NextFunction } from "express";
import { upload, serveUploadedFile } from "./localUpload";
import multer from "multer";

export function registerUploadRoutes(app: Express): void {
  app.post("/api/uploads", (req: Request, res: Response, next: NextFunction) => {
    upload.single("file")(req, res, (err: any) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({ error: "File too large. Maximum size is 10MB." });
        }
        return res.status(400).json({ error: err.message });
      } else if (err) {
        return res.status(400).json({ error: err.message || "Invalid file type. Only images are allowed." });
      }

      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const imageUrl = `/uploads/${req.file.filename}`;
      res.json({
        imageUrl,
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
      });
    });
  });

  app.get("/uploads/:filename", serveUploadedFile);
}
