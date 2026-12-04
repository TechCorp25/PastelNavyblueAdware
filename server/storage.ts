import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export interface StoredObject {
  bytes: Buffer;
  contentType: string;
}

export interface ObjectStorage {
  put(key: string, bytes: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<StoredObject | null>;
}

function safeSegments(key: string): string[] {
  const parts = key.split('/');
  if (!parts.length || parts.some((part) => !part || part === '.' || part === '..' || !/^[A-Za-z0-9._-]+$/.test(part))) {
    throw new Error('Invalid storage object key.');
  }
  return parts;
}

export class LocalObjectStorage implements ObjectStorage {
  private readonly root: string;

  constructor(root: string) {
    this.root = resolve(root);
  }

  private path(key: string): string {
    const path = resolve(this.root, ...safeSegments(key));
    if (!path.startsWith(`${this.root}${sep}`)) throw new Error('Invalid storage object key.');
    return path;
  }

  async put(key: string, bytes: Buffer, contentType: string): Promise<void> {
    const path = this.path(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
    await writeFile(`${path}.meta.json`, JSON.stringify({ contentType }), { mode: 0o600 });
  }

  async get(key: string): Promise<StoredObject | null> {
    const path = this.path(key);
    try {
      const [bytes, meta] = await Promise.all([
        readFile(path),
        readFile(`${path}.meta.json`, 'utf8').catch(() => '{"contentType":"application/octet-stream"}'),
      ]);
      const parsed = JSON.parse(meta) as { contentType?: string };
      return { bytes, contentType: parsed.contentType ?? 'application/octet-stream' };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw error;
    }
  }
}

class S3ObjectStorage implements ObjectStorage {
  constructor(private client: S3Client, private bucket: string) {}

  async put(key: string, bytes: Buffer, contentType: string): Promise<void> {
    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: safeSegments(key).join('/'), Body: bytes, ContentType: contentType }));
  }

  async get(key: string): Promise<StoredObject | null> {
    try {
      const value = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: safeSegments(key).join('/') }));
      if (!value.Body) return null;
      return {
        bytes: Buffer.from(await value.Body.transformToByteArray()),
        contentType: value.ContentType ?? 'application/octet-stream',
      };
    } catch (error) {
      if ((error as { name?: string }).name === 'NoSuchKey' || (error as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode === 404) return null;
      throw error;
    }
  }
}

export function createObjectStorage(env: NodeJS.ProcessEnv = process.env): ObjectStorage {
  const endpoint = env.PLATEWATCH_S3_ENDPOINT?.trim();
  const bucket = env.PLATEWATCH_S3_BUCKET?.trim();
  const region = env.PLATEWATCH_S3_REGION?.trim();
  const accessKeyId = env.PLATEWATCH_S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.PLATEWATCH_S3_SECRET_ACCESS_KEY?.trim();
  const configured = [endpoint, bucket, region, accessKeyId, secretAccessKey].some(Boolean);

  if (configured) {
    if (!bucket || !region) throw new Error('PLATEWATCH_S3_BUCKET and PLATEWATCH_S3_REGION are required when S3 storage is configured.');
    if (!!accessKeyId !== !!secretAccessKey) throw new Error('Set both PLATEWATCH_S3_ACCESS_KEY_ID and PLATEWATCH_S3_SECRET_ACCESS_KEY, or neither.');
    const client = new S3Client({
      ...(endpoint ? { endpoint } : {}),
      region,
      forcePathStyle: env.PLATEWATCH_S3_FORCE_PATH_STYLE !== 'false',
      ...(accessKeyId && secretAccessKey ? { credentials: { accessKeyId, secretAccessKey } } : {}),
    });
    return new S3ObjectStorage(client, bucket);
  }

  return new LocalObjectStorage(env.PLATEWATCH_STORAGE_DIR?.trim() || resolve(process.cwd(), 'var/storage'));
}
