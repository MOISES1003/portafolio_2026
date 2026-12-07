export const SESSION_COOKIE_NAME = "msa_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 días

export interface SessionPayload {
    userId: number;
    email: string;
    name: string;
    role: string;
    exp: number;
}

function getAuthSecret(): string {
    if (process.env.AUTH_SECRET) {
        return process.env.AUTH_SECRET;
    }
    if (process.env.NODE_ENV === "production") {
        // En producción debe definirse AUTH_SECRET; se deriva un respaldo determinístico solo para no abortar el arranque.
        console.warn("[auth] AUTH_SECRET no está definido en producción.");
    }
    return process.env.DIRECT_URL || "portafolio-2026-local-dev-auth-secret";
}

function toBase64Url(bytes: Uint8Array): string {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

async function getHmacKey(usage: KeyUsage[]): Promise<CryptoKey> {
    const encoder = new TextEncoder();
    return crypto.subtle.importKey(
        "raw",
        encoder.encode(getAuthSecret()),
        { name: "HMAC", hash: "SHA-256" },
        false,
        usage
    );
}

export async function signSessionToken(
    payload: Omit<SessionPayload, "exp">,
    maxAgeSeconds = SESSION_MAX_AGE_SECONDS
): Promise<string> {
    const fullPayload: SessionPayload = {
        ...payload,
        exp: Math.floor(Date.now() / 1000) + maxAgeSeconds,
    };

    const encoder = new TextEncoder();
    const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(fullPayload)));
    const key = await getHmacKey(["sign"]);
    const signatureBuffer = await crypto.subtle.sign(
        "HMAC",
        key,
        encoder.encode(encodedPayload)
    );
    const encodedSignature = toBase64Url(new Uint8Array(signatureBuffer));
    return `${encodedPayload}.${encodedSignature}`;
}

export async function verifySessionToken(
    token: string | undefined | null
): Promise<SessionPayload | null> {
    if (!token) return null;

    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [encodedPayload, encodedSignature] = parts;
    if (!encodedPayload || !encodedSignature) return null;

    try {
        const encoder = new TextEncoder();
        const key = await getHmacKey(["verify"]);
        const signatureBytes = fromBase64Url(encodedSignature);
        const signatureCopy = new Uint8Array(signatureBytes.length);
        signatureCopy.set(signatureBytes);

        const isValid = await crypto.subtle.verify(
            "HMAC",
            key,
            signatureCopy.buffer,
            encoder.encode(encodedPayload)
        );

        if (!isValid) return null;

        const payloadJson = new TextDecoder().decode(fromBase64Url(encodedPayload));
        const parsed = JSON.parse(payloadJson) as SessionPayload;

        if (!parsed || typeof parsed.userId !== "number" || typeof parsed.exp !== "number") {
            return null;
        }

        if (parsed.exp < Math.floor(Date.now() / 1000)) {
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
}
