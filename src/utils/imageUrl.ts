export const getBaseUrl = () => {
  return 'https://renta-carros-back-django.onrender.com'
}

export function getImageUrl(path: string) {
  if (!path) return '/placeholder-car.png'

  let cleanPath = path

  // Extraer la ruta relativa si el backend envía una URL absoluta (ej. con localhost, 127.0.0.1)
  if (cleanPath.includes('/media/')) {
    cleanPath = cleanPath.substring(cleanPath.indexOf('/media/'))
  } else if (cleanPath.startsWith('http')) {
    return cleanPath
  }

  const baseUrl = getBaseUrl()
  const normalizedPath = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`
  return `${baseUrl}${normalizedPath}`
}
