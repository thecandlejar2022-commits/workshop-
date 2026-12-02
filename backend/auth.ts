import { createHmac, timingSafeEqual } from "node:crypto";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

const COOKIE_NAME = "tcj_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function adminPassword(): string | undefined {
  const value = process.env["ADMIN_PASSWORD"];
  return value && value.length >= 8 ? value : undefined;
}

function sessionSecret(): string | undefined {
  return process.env["ADMIN_SESSION_SECRET"] || adminPassword();
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isAdminConfigured(): boolean {
  return Boolean(adminPassword());
}

export function isAdminRequest(): boolean {
  const secret = sessionSecret();
  const cookie = getCookie(COOKIE_NAME);
  if (!secret || !cookie) return false;
  const [expiresAt, signature] = cookie.split(".");
  if (!expiresAt || !signature || !/^\d+$/.test(expiresAt)) return false;
  if (Number(expiresAt) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(signature, sign(expiresAt, secret));
}

/** Throws unless the current request carries a valid admin session cookie. */
export function assertAdmin(): void {
  if (!isAdminRequest()) throw new Error("Unauthorized: please sign in to the admin portal.");
}

/** Verifies the password and sets the session cookie. Returns false on a wrong password. */
export function startAdminSession(password: string): boolean {
  const expected = adminPassword();
  const secret = sessionSecret();
  if (!expected || !secret) {
    throw new Error(
      "Admin access is not configured. Set ADMIN_PASSWORD (8+ characters) on the server.",
    );
  }
  if (!safeEqual(password, expected)) return false;
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS);
  setCookie(COOKIE_NAME, `${expiresAt}.${sign(expiresAt, secret)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env["NODE_ENV"] === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return true;
}

export function endAdminSession(): void {
  deleteCookie(COOKIE_NAME, { path: "/" });
}
