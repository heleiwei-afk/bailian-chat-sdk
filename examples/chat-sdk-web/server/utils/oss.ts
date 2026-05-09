import OSS from 'ali-oss';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';

const client = new OSS({
  region: config.oss.region,
  accessKeyId: config.oss.accessKeyId,
  accessKeySecret: config.oss.accessKeySecret,
  bucket: config.oss.bucket,
});

export function generateUploadUrl(fileExtension: string = 'webm') {
  const fileName = `audio/${Date.now()}-${uuidv4()}.${fileExtension}`;
  const expireTime = 3600; // 1 hour

  const uploadUrl = client.signatureUrl(fileName, {
    method: 'PUT',
    expires: expireTime,
    headers: {
      'Content-Type': `audio/${fileExtension}`,
    },
  });

  const ossUrl = `https://${config.oss.bucket}.${config.oss.region}.aliyuncs.com/${fileName}`;

  return { uploadUrl, ossUrl, fileName };
}
