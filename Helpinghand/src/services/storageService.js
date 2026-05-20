import { supabase } from '../supabase/supabaseConfig';
import { Platform } from 'react-native';

/**
 * Detect MIME type from a filename/path extension.
 */
const getMimeType = (filename) => {
    const ext = (filename || '').split('.').pop().toLowerCase();
    const mimeMap = {
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        png: 'image/png',
        gif: 'image/gif',
        webp: 'image/webp',
        bmp: 'image/bmp',
        svg: 'image/svg+xml',
        mp4: 'video/mp4',
        pdf: 'application/pdf',
    };
    return mimeMap[ext] || 'image/jpeg';
};

const decodeBase64 = (base64) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const lookup = new Uint8Array(256);
    for (let i = 0; i < chars.length; i++) {
        lookup[chars.charCodeAt(i)] = i;
    }

    let bufferLength = base64.length * 0.75;
    if (base64[base64.length - 1] === '=') bufferLength--;
    if (base64[base64.length - 2] === '=') bufferLength--;

    const arraybuffer = new ArrayBuffer(bufferLength);
    const bytes = new Uint8Array(arraybuffer);

    let p = 0;
    for (let i = 0; i < base64.length; i += 4) {
        let encoded1 = lookup[base64.charCodeAt(i)];
        let encoded2 = lookup[base64.charCodeAt(i + 1)];
        let encoded3 = lookup[base64.charCodeAt(i + 2)];
        let encoded4 = lookup[base64.charCodeAt(i + 3)];

        bytes[p++] = (encoded1 << 2) | (encoded2 >> 4);
        bytes[p++] = ((encoded2 & 15) << 4) | (encoded3 >> 2);
        bytes[p++] = ((encoded3 & 3) << 6) | (encoded4 & 63);
    }
    return arraybuffer;
};

export const storageService = {
    /**
     * Upload a file from a local URI to Supabase storage.
     * @param {string} path - Storage path (e.g. 'avatars/user123.jpg')
     * @param {string} uri - Local file URI
     * @param {string} base64 - Base64 encoded file data
     * @returns {string} publicUrl
     */
    uploadFile: async (path, uri, base64) => {
        const fileName = path.split('/').pop();
        const mimeType = getMimeType(fileName);

        let uploadData;
        
        if (base64) {
            uploadData = decodeBase64(base64);
        } else {
            const uploadUri = Platform.OS === 'android' && !uri.startsWith('file://') && !uri.startsWith('content://') 
                ? `file://${uri}` 
                : uri;
            const response = await fetch(uploadUri);
            uploadData = await response.blob();
        }

        console.log('--- SUPABASE UPLOAD DEBUG ---');
        console.log('Uploading to bucket: assets');
        console.log('Path:', path);

        const { data, error } = await supabase.storage
            .from('assets')
            .upload(path, uploadData, {
                cacheControl: '3600',
                upsert: true,
                contentType: mimeType,
            });

        if (error) {
            console.error('Supabase Storage Error:', error);
            throw error;
        }

        
        console.log('Upload success data:', data);

        const { data: { publicUrl } } = supabase.storage
            .from('assets')
            .getPublicUrl(path);

        return publicUrl;
    },

    /**
     * Get the public URL for an already-uploaded file.
     * @param {string} path - Storage path
     * @returns {string} publicUrl
     */
    getPublicUrl: (path) => {
        if (!path) return null;
        const { data: { publicUrl } } = supabase.storage
            .from('assets')
            .getPublicUrl(path);
        return publicUrl;
    },

    deleteFile: async (path) => {
        const { data, error } = await supabase.storage
            .from('assets')
            .remove([path]);

        if (error) throw error;
        return data;
    },
};

