import formidable from 'formidable';
import fs from 'fs';

export async function parseMultipartForm(req) {
  const form = formidable({ maxFileSize: 5 * 1024 * 1024 });

  const { fields, files } = await new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });

  const flatFields = {};
  for (const key of Object.keys(fields)) {
    flatFields[key] = Array.isArray(fields[key]) ? fields[key][0] : fields[key];
  }

  const readFileBuffer = (file) => {
    if (!file) return null;
    const singleFile = Array.isArray(file) ? file[0] : file;
    if (!singleFile) return null;
    return {
      buffer: fs.readFileSync(singleFile.filepath),
      filename: singleFile.originalFilename || 'upload',
      mimetype: singleFile.mimetype,
    };
  };

  return { fields: flatFields, files, readFileBuffer };
}
