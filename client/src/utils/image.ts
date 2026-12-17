export function getDisplayImageUrl(url?: string | null): string {
  if (!url) return '';
  if (url.includes('.amazonaws.com/')) {
    const parts = url.split('.amazonaws.com/');
    if (parts.length > 1) {
      // A cache-buster (?t=...) must not become part of the S3 key — pass it through separately.
      const [key, query] = parts[1].split('?');
      return `/api/products/image-proxy?key=${encodeURIComponent(key)}${query ? `&${query}` : ''}`;
    }
  }
  return url;
}
