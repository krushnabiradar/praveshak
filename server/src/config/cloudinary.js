import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dpgtvxmpl',
  api_key: process.env.CLOUDINARY_API_KEY || '433782239814215',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'Ye68OaMZMRsOjExMiFWpM_f-7A0',
  secure: true
});

export { cloudinary };

