import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";
import { Readable } from "node:stream";

let bucket: GridFSBucket | null = null;

export async function connectDb(uri: string): Promise<typeof mongoose> {
  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri);
  const db = conn.connection.db;
  if (!db) {
    throw new Error("MongoDB connection established without a database handle.");
  }
  bucket = new GridFSBucket(db, { bucketName: "uploads" });
  return conn;
}

export function getBucket(): GridFSBucket {
  if (!bucket) {
    throw new Error("GridFS bucket is not initialized. Call connectDb() first.");
  }
  return bucket;
}

export async function saveBufferToGridFS(
  buffer: Buffer,
  filename: string,
  contentType: string,
): Promise<{ gridFsId: string; name: string; size: number; type: string; addedAt: number }> {
  const b = getBucket();
  const safeType = contentType || "application/octet-stream";
  const uploadStream = b.openUploadStream(filename, {
    contentType: safeType,
    metadata: { originalName: filename },
  });

  await new Promise<void>((resolve, reject) => {
    Readable.from(buffer)
      .pipe(uploadStream)
      .on("error", reject)
      .on("finish", () => resolve());
  });

  return {
    gridFsId: uploadStream.id.toString(),
    name: filename,
    size: buffer.byteLength,
    type: safeType,
    addedAt: Date.now(),
  };
}

export async function deleteFromGridFS(gridFsId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(gridFsId)) return;
  try {
    await getBucket().delete(new mongoose.Types.ObjectId(gridFsId));
  } catch {
    // File may already be deleted; ignore cleanup errors
  }
}
