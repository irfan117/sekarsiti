const PAGES_ORIGIN = 'https://sekarsiti.pages.dev';
const ROOT_DOMAIN = 'ssiti.tech';

export default {
  async fetch(request: Request): Promise<Response> {
    const incomingUrl = new URL(request.url);
    const hostname = incomingUrl.hostname.toLowerCase();

    if (hostname === `www.${ROOT_DOMAIN}`) {
      return Response.redirect(`https://${ROOT_DOMAIN}${incomingUrl.pathname}${incomingUrl.search}`, 301);
    }

    const targetUrl = new URL(`${incomingUrl.pathname}${incomingUrl.search}`, PAGES_ORIGIN);
    const headers = new Headers(request.headers);
    headers.set('X-Forwarded-Host', hostname);

    const isStaticAsset =
      incomingUrl.pathname.startsWith('/assets/') ||
      incomingUrl.pathname.startsWith('/images/');

    const response = await fetch(targetUrl.toString(), {
      method: request.method,
      headers,
      body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
      redirect: 'manual',
    });

    const outHeaders = new Headers(response.headers);
    if (isStaticAsset && !outHeaders.has('Cache-Control')) {
      outHeaders.set('Cache-Control', 'public, max-age=86400');
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: outHeaders,
    });
  },
};
