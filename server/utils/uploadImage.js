import cloudinary from '../config/cloudinary.js';

export const uploadToCloudinary = (buffer, folder = 'shopsphere') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });

export const uploadMultipleImages = async (files, folder = 'shopsphere/products') => {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return files.map((_, i) => `https://picsum.photos/seed/${Date.now() + i}/400/400`);
  }
  const uploads = files.map((file) => uploadToCloudinary(file.buffer, folder));
  const results = await Promise.all(uploads);
  return results.map((r) => r.secure_url);
};

export const deleteFromCloudinary = async (publicId) => {
  if (process.env.CLOUDINARY_CLOUD_NAME && publicId) {
    await cloudinary.uploader.destroy(publicId);
  }
};
