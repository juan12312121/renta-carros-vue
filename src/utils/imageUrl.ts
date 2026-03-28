export const getBaseUrl = () => {
  return 'https://renta-carros-back-django.onrender.com'
}

export function getImageUrl(path: string) {
  if (!path) {
    console.warn('[IMAGE URL] No path provided, using placeholder.');
    return '/placeholder-car.png'
  }

  let cleanPath = path
  console.log('[IMAGE URL] Original path:', path);

  // Handle absolute URLs from local development sent by backend
  if (cleanPath.startsWith('http')) {
    if (cleanPath.includes('127.0.0.1') || cleanPath.includes('localhost')) {
      if (cleanPath.includes('/media/')) {
        cleanPath = cleanPath.substring(cleanPath.indexOf('/media/'))
        console.log('[IMAGE URL] Cleaned localhost path:', cleanPath);
      }
    } else {
      console.log('[IMAGE URL] Absolute URL (Prod):', cleanPath);
      return cleanPath
    }
  }

  // Ensure path contains /media/ which is standard for Django media files
  if (cleanPath.includes('/media/')) {
    cleanPath = cleanPath.substring(cleanPath.indexOf('/media/'))
  } else {
    // If it's a relative path without /media/, add it
    const relativePart = cleanPath.startsWith('/') ? cleanPath.slice(1) : cleanPath
    cleanPath = `/media/${relativePart}`
    console.log('[IMAGE URL] Path relative forced with media:', cleanPath);
  }

  const baseUrl = getBaseUrl()
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
  const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`
  
  const finalUrl = `${normalizedBase}${normalizedPath}`
  
  // SUPER FALLBACK: Si sabemos que la imagen está en 'uploads/', 
  // es muy probable que Render la haya borrado. Devolvemos Unsplash.
  if (finalUrl.includes('/media/uploads/')) {
    console.warn('[IMAGE URL] Fallback detectado para Render uploads.');
    return 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800'
  }

  console.log('[IMAGE URL] Final Resolved URL:', finalUrl);
  return finalUrl
}
