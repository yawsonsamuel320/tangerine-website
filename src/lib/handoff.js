import { SITE_URL } from "./format";

// Hands the web cart to the app.
//
// The app already opens https://tangerineshopper.com/share/cart/{id}: it
// reads shared_carts/{id} and puts those items in its cart
// (SharedCartHandler). firestore.rules let a signed-in user create a shared
// cart with createdBy = their uid, so the website signs the visitor in
// anonymously (Firebase Auth REST API) and writes one.
//
// Needs Anonymous sign-in turned on in Firebase console → Authentication →
// Sign-in method.

const API_KEY = "AIzaSyBHg_6WthosffMp5aAz5pCdpqM3jEerwq8";
const PROJECT = "makola-aff4c";
const AUTH_KEY = "tangerine.anonAuth.v1";

async function postJson(url, body, headers = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.code = msg;
    throw err;
  }
  return data;
}

// Reuses one anonymous account per browser, refreshing its token, so each
// handoff doesn't make a new user.
async function getIdToken() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
  } catch {
    saved = null;
  }

  if (saved?.idToken && saved.expiresAt > Date.now() + 60_000) {
    return saved;
  }

  if (saved?.refreshToken) {
    try {
      const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: saved.refreshToken,
        }),
      });
      if (r.ok) {
        const d = await r.json();
        const next = {
          uid: d.user_id,
          idToken: d.id_token,
          refreshToken: d.refresh_token,
          expiresAt: Date.now() + Number(d.expires_in) * 1000,
        };
        localStorage.setItem(AUTH_KEY, JSON.stringify(next));
        return next;
      }
    } catch {
      /* fall through to a new sign-up */
    }
  }

  const d = await postJson(
    `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    { returnSecureToken: true }
  );
  const next = {
    uid: d.localId,
    idToken: d.idToken,
    refreshToken: d.refreshToken,
    expiresAt: Date.now() + Number(d.expiresIn) * 1000,
  };
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

// ---------- Firestore REST encoding ----------

// The app's CartItem reads price as a double, so prices are written as
// doubleValue even when they're whole numbers (GH₵5 would else be an int).
class Double {
  constructor(n) {
    this.n = Number(n);
  }
}

function enc(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Double) return { doubleValue: v.n };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number")
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (typeof v === "object") {
    const fields = {};
    for (const [k, x] of Object.entries(v)) fields[k] = enc(x);
    return { mapValue: { fields } };
  }
  return { stringValue: String(v) };
}

/**
 * Saves the cart as shared_carts/{id} and returns
 * { id, url: https link (QR codes, WhatsApp), appUrl: tangerine:// link }.
 */
export async function createSharedCart(items) {
  const { uid, idToken } = await getIdToken();

  const now = new Date();
  const doc = {
    items: items.map((i) => ({
      productId: i.productId,
      name: i.name,
      imageUrl: i.imageUrl || "",
      price: new Double(i.price),
      typicalPrice: i.typicalPrice ? new Double(i.typicalPrice) : null,
      quantity: i.quantity,
      vendorName: i.vendorName || "",
      vendorId: i.vendorId,
      variant: i.variant || null,
      specification: null,
      noProcessingFee: !!i.noProcessingFee,
      ...(i.productGroupId ? { productGroupId: i.productGroupId } : {}),
    })),
    createdBy: uid,
    createdAt: now,
    expiresAt: new Date(now.getTime() + 7 * 24 * 3600 * 1000),
    source: "web",
  };

  const fields = enc(doc).mapValue.fields;
  const res = await postJson(
    `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/shared_carts`,
    { fields },
    { Authorization: `Bearer ${idToken}` }
  );
  const id = res.name.split("/").pop();
  return {
    id,
    url: `${SITE_URL}/share/cart/${id}`,
    appUrl: `tangerine://share/cart/${id}`,
  };
}

/** A short, human message for a failed handoff. */
export function handoffErrorMessage(err) {
  const code = String(err?.code || err?.message || "");
  if (code.includes("ADMIN_ONLY_OPERATION") || code.includes("OPERATION_NOT_ALLOWED")) {
    return "Sending carts to the app isn't switched on yet. Please add these items in the Tangerine app for now.";
  }
  if (code.includes("PERMISSION_DENIED")) {
    return "We couldn't save your cart. Please try again in a moment.";
  }
  if (err instanceof TypeError) {
    return "You seem to be offline. Check your connection and try again.";
  }
  return "Something went wrong sending your cart. Please try again.";
}
