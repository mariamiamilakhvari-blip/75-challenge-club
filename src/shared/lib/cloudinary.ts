import { randomUUID } from 'node:crypto';

import { v2 as cloudinary } from 'cloudinary';

export type UploadedImage = { secureUrl: string; publicId: string };

// Journey photos are stored as "authenticated" assets: they can only be viewed
// through URLs signed with the API secret, which never leaves the server.
const DELIVERY_TYPE = 'authenticated';

/**
 * Thin wrapper over the Cloudinary SDK, configured from CLOUDINARY_URL
 * (cloudinary://<api_key>:<api_secret>@<cloud_name>).
 */
class CloudinaryClient {
  private configured = false;

  get isConfigured(): boolean {
    return Boolean(this.credentials());
  }

  private credentials(): { cloudName: string; apiKey: string; apiSecret: string } | null {
    const raw = process.env.CLOUDINARY_URL?.trim();
    if (!raw) return null;
    try {
      const url = new URL(raw);
      if (url.protocol !== 'cloudinary:' || !url.hostname || !url.username || !url.password) return null;
      return {
        cloudName: url.hostname,
        apiKey: decodeURIComponent(url.username),
        apiSecret: decodeURIComponent(url.password),
      };
    } catch {
      return null;
    }
  }

  private sdk() {
    if (!this.configured) {
      const creds = this.credentials();
      if (!creds) throw new Error('CLOUDINARY_NOT_CONFIGURED');
      cloudinary.config({ cloud_name: creds.cloudName, api_key: creds.apiKey, api_secret: creds.apiSecret, secure: true });
      this.configured = true;
    }
    return cloudinary;
  }

  private newPublicId(folder: string): string {
    return `${folder}/${randomUUID()}`;
  }

  /** Signed server-side upload of a data URL into `folder`, under an unguessable id. */
  async upload(dataUrl: string, folder: string): Promise<UploadedImage> {
    const result = await this.sdk().uploader.upload(dataUrl, {
      public_id: this.newPublicId(folder),
      asset_folder: folder,
      type: DELIVERY_TYPE,
      resource_type: 'image',
      allowed_formats: ['jpg', 'png', 'webp'],
      overwrite: false,
    });
    return { secureUrl: result.secure_url, publicId: result.public_id };
  }

  /** Moves an asset to a fresh id so every URL handed out before stops working. */
  async rotate(publicId: string, folder: string): Promise<UploadedImage> {
    const result = await this.sdk().uploader.rename(publicId, this.newPublicId(folder), {
      type: DELIVERY_TYPE,
      to_type: DELIVERY_TYPE,
      resource_type: 'image',
      invalidate: true,
      overwrite: false,
    });
    return { secureUrl: result.secure_url, publicId: result.public_id };
  }

  async destroy(publicId: string): Promise<void> {
    await this.sdk().uploader.destroy(publicId, { type: DELIVERY_TYPE, resource_type: 'image', invalidate: true });
  }

  /** Deletes every asset under `folder`, then the (now empty) folder itself. */
  async destroyFolder(folder: string): Promise<void> {
    const sdk = this.sdk();
    await sdk.api.delete_resources_by_prefix(`${folder}/`, { type: DELIVERY_TYPE, resource_type: 'image', invalidate: true });
    // the folder may never have been created (or is already gone): nothing left to clean
    await sdk.api.delete_folder(folder).catch(() => undefined);
  }

  /** Signed delivery URL, auto format + quality. Only hand it to viewers allowed to see the photo. */
  deliveryUrl(publicId: string): string {
    return this.sdk().url(publicId, {
      type: DELIVERY_TYPE,
      resource_type: 'image',
      sign_url: true,
      secure: true,
      transformation: [{ fetch_format: 'auto', quality: 'auto' }],
    });
  }
}

export const cloudinaryClient = new CloudinaryClient();
