import path from 'path';
import fs from 'fs';

const useBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;

function safeExtension(filename) {
  const ext = path.extname(filename || '').toLowerCase();
  return /^\.[a-z0-9]{1,5}$/.test(ext) ? ext : '';
}

export async function uploadImage(buffer, filename, folder = 'uploads') {
  const uniqueName = `${folder}/${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExtension(filename)}`;

  if (useBlob()) {
    const { put } = await import('@vercel/blob');
    const blob = await put(uniqueName, buffer, { access: 'public' });
    return blob.url;
  }

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', folder);
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const localFilename = path.basename(uniqueName);
  const filePath = path.join(uploadsDir, localFilename);
  fs.writeFileSync(filePath, buffer);

  return `/uploads/${folder}/${localFilename}`;
}
