import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import type { Response } from "express";
import { Readable } from "stream";

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3Client) {
    const region = process.env.AWS_REGION || "us-east-1";
    const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

    if (!accessKeyId || !secretAccessKey) {
      throw new Error("AWS credentials not configured. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.");
    }

    s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }
  return s3Client;
}

function getBucketName(): string {
  const bucketName = process.env.AWS_S3_BUCKET;
  if (!bucketName) {
    throw new Error("AWS_S3_BUCKET environment variable not set");
  }
  return bucketName;
}

export class S3StorageService {
  async getUploadUrl(contentType?: string): Promise<{ uploadURL: string; objectPath: string }> {
    const client = getS3Client();
    const bucketName = getBucketName();
    const objectId = randomUUID();
    const objectKey = `uploads/${objectId}`;

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
      ContentType: contentType || "application/octet-stream",
    });

    const uploadURL = await getSignedUrl(client, command, { expiresIn: 900 });

    return {
      uploadURL,
      objectPath: `/objects/${objectKey}`,
    };
  }

  async getObjectStream(objectPath: string): Promise<{ stream: Readable; contentType: string; contentLength: number }> {
    const client = getS3Client();
    const bucketName = getBucketName();
    
    // Remove /objects/ prefix
    const objectKey = objectPath.replace(/^\/objects\//, "");

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    });

    const response = await client.send(command);

    if (!response.Body) {
      throw new Error("Object not found");
    }

    return {
      stream: response.Body as Readable,
      contentType: response.ContentType || "application/octet-stream",
      contentLength: response.ContentLength || 0,
    };
  }

  async downloadObject(objectPath: string, res: Response): Promise<void> {
    try {
      const { stream, contentType, contentLength } = await this.getObjectStream(objectPath);

      res.set({
        "Content-Type": contentType,
        "Content-Length": contentLength,
        "Cache-Control": "public, max-age=3600",
      });

      stream.pipe(res);
    } catch (error) {
      console.error("Error downloading file:", error);
      if (!res.headersSent) {
        res.status(404).json({ error: "Object not found" });
      }
    }
  }

  async deleteObject(objectPath: string): Promise<void> {
    const client = getS3Client();
    const bucketName = getBucketName();
    
    const objectKey = objectPath.replace(/^\/objects\//, "");

    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    });

    await client.send(command);
  }
}

export const s3StorageService = new S3StorageService();
