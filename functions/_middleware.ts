interface Env {
  SUPABASE_URL?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

type PagesFunction<T = Record<string, unknown>> = (context: {
  request: Request;
  env: T;
  next: () => Promise<Response>;
}) => Promise<Response> | Response;

interface HTMLRewriterElement {
  setInnerContent(content: string): void;
  setAttribute(name: string, value: string): void;
  after(content: string, options?: { html?: boolean }): void;
}

declare class HTMLRewriter {
  on(selector: string, handlers: { element: (el: HTMLRewriterElement) => void }): HTMLRewriter;
  transform(response: Response): Response;
}

interface InvitationPreviewRow {
  id: string;
  slug: string;
  bride_name?: string | null;
  groom_name?: string | null;
  client_name?: string | null;
  event_date_formatted?: string | null;
  akad_venue?: string | null;
  resepsi_venue?: string | null;
  city?: string | null;
  media_slots?: {
    shareImage?: string;
    ogImage?: string;
    closingImage?: string;
    heroImage?: string;
    spotlightImage?: string;
    bridePortrait?: string;
    groomPortrait?: string;
    galleryImages?: string[];
  } | null;
}

const RESERVED_PATHS = new Set([
  '',
  'index.html',
  'admin',
  'portal',
  'order',
  'login',
  'api',
  'assets',
  'images',
  'videos',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
]);

const RESERVED_SUBDOMAINS = new Set(['www', 'app', 'admin', 'api', 'stage']);

function extractClientLookup(request: Request, url: URL): { slug: string | null; guestName: string | null } {
  const params = url.searchParams;

  if (
    params.get('admin') === 'true' ||
    params.get('view') === 'admin' ||
    params.get('view') === 'portal' ||
    params.get('portal') ||
    params.get('demo') ||
    params.get('order') ||
    params.get('view') === 'order'
  ) {
    return { slug: null, guestName: null };
  }

  const rawGuest = params.get('to') || params.get('u');
  const guestName =
    rawGuest && params.get('notamu') !== '1'
      ? rawGuest.replace(/[<>]/g, '').trim().slice(0, 64) || null
      : null;

  const querySlug = params.get('client') || params.get('undangan') || params.get('subdomain');
  if (querySlug && querySlug.trim()) {
    return { slug: querySlug.trim().toLowerCase(), guestName };
  }

  const rawPath = decodeURIComponent(url.pathname || '').replace(/^\/+|\/+$/g, '').trim();
  if (rawPath) {
    const segments = rawPath.split('/').filter(Boolean);
    if (segments.length === 1 && !RESERVED_PATHS.has(segments[0].toLowerCase())) {
      return { slug: segments[0].toLowerCase(), guestName };
    }
    if (
      segments.length === 2 &&
      (segments[0].toLowerCase() === 'u' || segments[0].toLowerCase() === 'undangan') &&
      !RESERVED_PATHS.has(segments[1].toLowerCase())
    ) {
      return { slug: segments[1].toLowerCase(), guestName };
    }
  }

  const hostHeader = (
    request.headers.get('X-Forwarded-Host') ||
    request.headers.get('Host') ||
    url.hostname
  )
    .split(':')[0]
    .trim()
    .toLowerCase();

  if (
    hostHeader &&
    hostHeader !== 'localhost' &&
    hostHeader !== '127.0.0.1' &&
    !hostHeader.endsWith('.localhost') &&
    !hostHeader.endsWith('.pages.dev') &&
    !hostHeader.endsWith('.vercel.app') &&
    !/^(\d{1,3}\.){3}\d{1,3}$/.test(hostHeader)
  ) {
    const parts = hostHeader.split('.');
    if (parts.length >= 3 && !RESERVED_SUBDOMAINS.has(parts[0])) {
      return { slug: parts[0], guestName };
    }
  }

  return { slug: null, guestName: null };
}

function toAbsoluteUrl(rawUrl: string | undefined, origin: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${origin}${trimmed}`;
  return `${origin}/${trimmed}`;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return context.next();
  }

  const url = new URL(request.url);
  const pathLower = url.pathname.toLowerCase();

  // Skip API & static asset paths immediately
  if (
    pathLower.startsWith('/api/') ||
    pathLower.startsWith('/assets/') ||
    pathLower.startsWith('/images/') ||
    pathLower.startsWith('/videos/') ||
    /\.[a-z0-9]{2,5}$/i.test(pathLower)
  ) {
    return context.next();
  }

  const { slug, guestName } = extractClientLookup(request, url);
  if (!slug) {
    return context.next();
  }

  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const supabaseKey =
    env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get('Content-Type') || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  let invitation: InvitationPreviewRow | null = null;
  try {
    const encoded = encodeURIComponent(slug);
    const select =
      'id,slug,bride_name,groom_name,client_name,event_date_formatted,akad_venue,resepsi_venue,city,media_slots';
    const queryUrl = `${supabaseUrl.replace(/\/+$/, '')}/rest/v1/invitations?or=(slug.eq.${encoded},id.eq.${encoded})&select=${select}&limit=1`;

    const dbRes = await fetch(queryUrl, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
      },
      signal: AbortSignal.timeout(2000),
    });

    if (dbRes.ok) {
      const rows = (await dbRes.json()) as InvitationPreviewRow[];
      if (Array.isArray(rows) && rows.length > 0) {
        invitation = rows[0];
      }
    }
  } catch {
    return response;
  }

  if (!invitation) {
    return response;
  }

  const coupleTitle =
    invitation.bride_name && invitation.groom_name
      ? `${invitation.bride_name} & ${invitation.groom_name}`
      : invitation.client_name || 'Pernikahan Kami';

  const ogTitle = `Undangan Pernikahan ${coupleTitle}`;
  const venue = invitation.resepsi_venue || invitation.akad_venue || '';
  const datePart = invitation.event_date_formatted || '';
  const cityPart = invitation.city || '';
  const details = [datePart, venue, cityPart].filter(Boolean).join(' · ');

  const ogDescription = guestName
    ? `Kepada Yth. ${guestName} — Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Anda menghadiri pernikahan ${coupleTitle}${details ? ` (${details})` : ''}.`
    : `Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Anda menghadiri hari bahagia pernikahan ${coupleTitle}${details ? ` · ${details}` : ''}.`;

  const publicOrigin = 'https://ssiti.tech';
  const slots = invitation.media_slots || {};
  const rawPreviewImage =
    slots.shareImage ||
    slots.ogImage ||
    slots.closingImage ||
    slots.heroImage ||
    slots.spotlightImage ||
    slots.bridePortrait ||
    slots.groomPortrait ||
    (Array.isArray(slots.galleryImages) ? slots.galleryImages[0] : undefined);
  const ogImage =
    toAbsoluteUrl(rawPreviewImage, publicOrigin) ||
    `${publicOrigin}/images/hero_invitation_showcase_1790827045499.jpg`;

  const forwardedHost = request.headers.get('X-Forwarded-Host')?.split(':')[0]?.trim();
  const canonicalUrl = forwardedHost
    ? `https://${forwardedHost}${url.pathname === '/' ? '' : url.pathname}${url.search}`
    : `${publicOrigin}/${encodeURIComponent(invitation.slug || slug)}${url.search}`;

  const rewriter = new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(ogTitle);
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute('href', canonicalUrl);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', ogDescription);
      },
    })
    .on('meta[property="og:site_name"]', {
      element(el) {
        el.setAttribute('content', `Undangan ${coupleTitle}`);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', canonicalUrl);
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', ogTitle);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', ogDescription);
      },
    })
    .on('meta[property="og:image"]', {
      element(el) {
        el.setAttribute('content', ogImage);
        el.after(
          `\n    <meta property="og:image:secure_url" content="${ogImage}" />\n    <meta property="og:image:type" content="image/jpeg" />\n    <meta property="og:image:width" content="900" />\n    <meta property="og:image:height" content="900" />`,
          { html: true }
        );
      },
    })
    .on('meta[property="og:image:alt"]', {
      element(el) {
        el.setAttribute('content', ogTitle);
      },
    })
    .on('meta[name="twitter:url"]', {
      element(el) {
        el.setAttribute('content', canonicalUrl);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', ogTitle);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', ogDescription);
      },
    })
    .on('meta[name="twitter:image"]', {
      element(el) {
        el.setAttribute('content', ogImage);
      },
    });

  return rewriter.transform(response);
};
