import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import * as oidc from 'openid-client';

export interface UserIdentity {
  issuer: string;
  subject: string;
  name?: string;
  email?: string;
  roles: string[];
  development: boolean;
}

export interface UserAuthConfig {
  mode: 'development' | 'oidc';
  issuer?: string;
  clientId?: string;
  clientSecret?: string;
  redirectUri?: string;
  sessionSecret: string;
  secureCookies: boolean;
  developmentSignIn: boolean;
}

interface SessionPayload extends UserIdentity {
  exp: number;
  nonce: string;
}

interface OidcTransaction {
  verifier: string;
  nonce: string;
  expiresAt: number;
}

const COOKIE_NAME = 'platewatch_session';
const OIDC_STATE_COOKIE = 'platewatch_oidc_state';
const SESSION_SECONDS = 8 * 60 * 60;
const TRANSACTION_SECONDS = 10 * 60;

export class UserAuthService {
  private readonly transactions = new Map<string, OidcTransaction>();
  private configPromise: Promise<oidc.Configuration> | null = null;

  constructor(private readonly options: UserAuthConfig) {
    if (options.sessionSecret.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters.');
    if (options.mode === 'oidc' && (!options.issuer || !options.clientId || !options.clientSecret || !options.redirectUri)) {
      throw new Error('OIDC mode requires PLATEWATCH_OIDC_ISSUER, PLATEWATCH_OIDC_CLIENT_ID, PLATEWATCH_OIDC_CLIENT_SECRET and PLATEWATCH_OIDC_REDIRECT_URI.');
    }
  }

  get mode() {
    return this.options.mode;
  }

  get developmentSignInEnabled() {
    return this.options.mode === 'development' && this.options.developmentSignIn;
  }

  private config(): Promise<oidc.Configuration> {
    if (!this.options.issuer || !this.options.clientId || !this.options.clientSecret) throw new Error('OIDC is not configured.');
    this.configPromise ??= oidc.discovery(new URL(this.options.issuer), this.options.clientId, this.options.clientSecret);
    return this.configPromise;
  }

  async beginOidcSignIn(): Promise<{ url: string; setCookie: string }> {
    if (this.options.mode !== 'oidc') throw new Error('OIDC sign-in is disabled.');
    const state = oidc.randomState();
    const verifier = oidc.randomPKCECodeVerifier();
    const challenge = await oidc.calculatePKCECodeChallenge(verifier);
    const nonce = oidc.randomNonce();
    this.transactions.set(state, { verifier, nonce, expiresAt: Date.now() + TRANSACTION_SECONDS * 1000 });
    for (const [key, value] of this.transactions) if (value.expiresAt < Date.now()) this.transactions.delete(key);
    const configuration = await this.config();
    const target = oidc.buildAuthorizationUrl(configuration, {
      redirect_uri: this.options.redirectUri!,
      scope: 'openid profile email',
      response_type: 'code',
      state,
      nonce,
      code_challenge: challenge,
      code_challenge_method: 'S256',
    });
    return {
      url: target.href,
      setCookie: `${OIDC_STATE_COOKIE}=${state}; Path=/api/auth/oidc; HttpOnly; SameSite=Lax; Max-Age=${TRANSACTION_SECONDS}${this.options.secureCookies ? '; Secure' : ''}`,
    };
  }

  async completeOidcSignIn(params: URLSearchParams, stateCookie: string | undefined): Promise<string> {
    if (this.options.mode !== 'oidc') throw new Error('OIDC sign-in is disabled.');
    const state = params.get('state') ?? '';
    const transaction = this.transactions.get(state);
    this.transactions.delete(state);
    if (!state || !stateCookie || stateCookie !== state || !transaction || transaction.expiresAt < Date.now()) {
      throw new Error('OIDC sign-in state is invalid or expired.');
    }
    if (params.has('error')) throw new Error(`OIDC provider returned ${params.get('error')}.`);
    const callback = new URL(this.options.redirectUri!);
    callback.search = params.toString();
    const tokens = await oidc.authorizationCodeGrant(await this.config(), callback, {
      pkceCodeVerifier: transaction.verifier,
      expectedState: state,
      expectedNonce: transaction.nonce,
      idTokenExpected: true,
    });
    const claims = tokens.claims() as Record<string, unknown> | undefined;
    const subject = typeof claims?.sub === 'string' ? claims.sub : '';
    if (!subject) throw new Error('OIDC identity token is missing its subject.');
    const rolesValue = claims?.roles ?? claims?.role ?? [];
    const roles = Array.isArray(rolesValue)
      ? rolesValue.filter((value): value is string => typeof value === 'string')
      : typeof rolesValue === 'string' ? [rolesValue] : [];
    return this.sessionCookie({
      issuer: this.options.issuer!,
      subject,
      ...(typeof claims?.name === 'string' ? { name: claims.name } : {}),
      ...(typeof claims?.email === 'string' ? { email: claims.email } : {}),
      roles,
      development: false,
    });
  }

  createDevelopmentSession(): string {
    if (!this.developmentSignInEnabled) throw new Error('Development sign-in is disabled.');
    return this.sessionCookie({
      issuer: 'development',
      subject: 'development:officer',
      name: 'Development officer',
      roles: ['officer'],
      development: true,
    });
  }

  session(cookie: string | undefined): UserIdentity | null {
    if (!cookie) return null;
    const [payloadPart, signaturePart] = cookie.split('.');
    if (!payloadPart || !signaturePart) return null;
    const expected = createHmac('sha256', this.options.sessionSecret).update(payloadPart).digest();
    let presented: Buffer;
    try {
      presented = Buffer.from(signaturePart, 'base64url');
    } catch {
      return null;
    }
    if (presented.length !== expected.length || !timingSafeEqual(presented, expected)) return null;
    try {
      const payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as SessionPayload;
      if (payload.exp <= Math.floor(Date.now() / 1000) || !payload.subject || !payload.issuer) return null;
      const { exp: _exp, nonce: _nonce, ...identity } = payload;
      return identity;
    } catch {
      return null;
    }
  }

  clearCookie(): string {
    return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${this.options.secureCookies ? '; Secure' : ''}`;
  }

  sessionCookie(identity: UserIdentity): string {
    const payload: SessionPayload = {
      ...identity,
      exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
      nonce: randomUUID(),
    };
    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = createHmac('sha256', this.options.sessionSecret).update(encoded).digest('base64url');
    return `${COOKIE_NAME}=${encoded}.${signature}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_SECONDS}${this.options.secureCookies ? '; Secure' : ''}`;
  }
}

export function cookieValue(header: string | undefined, name: string): string | undefined {
  for (const value of (header ?? '').split(';')) {
    const [key, ...parts] = value.trim().split('=');
    if (key === name) return parts.join('=');
  }
  return undefined;
}

export const USER_SESSION_COOKIE = COOKIE_NAME;
export const OIDC_STATE_COOKIE_NAME = OIDC_STATE_COOKIE;
