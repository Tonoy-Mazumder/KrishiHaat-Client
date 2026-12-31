
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const HOP_BY_HOP_HEADERS = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
  "accept-encoding",
];

async function proxyRequest(request: Request): Promise<Response> {
  try {
    const backendBaseUrl = process.env.BACKEND_API_URL;

    if (!backendBaseUrl) {
      return NextResponse.json(
        { success: false, message: "Backend API URL is not configured." },
        { status: 500 }
      );
    }

    const incomingUrl = new URL(request.url);
    const backendUrl = new URL(
      `${incomingUrl.pathname}${incomingUrl.search}`,
      backendBaseUrl.endsWith("/")
        ? backendBaseUrl
        : `${backendBaseUrl}/`
    );

    // Forward request headers, including Cookie and Origin.
    const headers = new Headers(request.headers);

    for (const header of HOP_BY_HOP_HEADERS) {
      headers.delete(header);
    }

    // Forward the request body for methods that support one.
    const body =
      request.method === "GET" || request.method === "HEAD"
        ? undefined
        : await request.arrayBuffer();

    const upstreamResponse = await fetch(backendUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      redirect: "manual",
    });

    // Copy response headers except headers that need special handling.
    const responseHeaders = new Headers();

    upstreamResponse.headers.forEach((value, key) => {
      if (
        !HOP_BY_HOP_HEADERS.includes(key.toLowerCase()) &&
        key.toLowerCase() !== "set-cookie" &&
        key.toLowerCase() !== "content-encoding"
      ) {
        responseHeaders.set(key, value);
      }
    });

    // Preserve every Set-Cookie header separately.
    const cookieHeaders = (
      upstreamResponse.headers as Headers & {
        getSetCookie: () => string[];
      }
    ).getSetCookie();

    for (const cookie of cookieHeaders) {
      responseHeaders.append("Set-Cookie", cookie);
    }

    responseHeaders.set("Cache-Control", "no-store");

    const responseBody =
      request.method === "HEAD" ||
      [204, 205, 304].includes(upstreamResponse.status)
        ? null
        : await upstreamResponse.arrayBuffer();

    return new Response(responseBody, {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error(
      "Backend proxy request failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { success: false, message: "Backend service is unavailable." },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const HEAD = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
