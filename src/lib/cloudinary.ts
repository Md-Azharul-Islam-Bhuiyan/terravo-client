export async function uploadToCloudinary(file: File, folder?: string): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const targetFolder = folder || process.env.NEXT_PUBLIC_CLOUDINARY_FOLDER || 'terravo';

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary environment variables (CLOUD_NAME or UPLOAD_PRESET) are missing.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  if (targetFolder) {
    formData.append('folder', targetFolder);
  }

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: 'POST', body: formData },
  );

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const message = errData?.error?.message || 'Image upload failed';
    throw new Error(message);
  }

  const data = await res.json();
  return data.secure_url;
}

