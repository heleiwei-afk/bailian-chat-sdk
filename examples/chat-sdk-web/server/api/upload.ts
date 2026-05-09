import { Request, Response } from 'express';
import { generateUploadUrl } from '../utils/oss';

export async function handleUploadUrl(req: Request, res: Response) {
  try {
    const { fileExtension = 'webm' } = req.query;
    const { uploadUrl, ossUrl, fileName } = generateUploadUrl(fileExtension as string);

    res.json({
      uploadUrl,
      ossUrl,
      fileName,
      expiresIn: 3600,
    });
  } catch (error) {
    console.error('Generate upload URL failed:', error);
    res.status(500).json({ error: 'Generate upload URL failed' });
  }
}
