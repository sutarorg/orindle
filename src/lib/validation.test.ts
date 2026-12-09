import { describe, expect, it } from "vitest";
import { validateAuth, validateContact } from "@/lib/validation";

describe("validateContact", () => {
  const valid = {
    name: "Reader",
    email: "reader@example.com",
    subject: "editorial" as const,
    message: "This is a sufficiently long message for the form.",
  };

  it("accepts a valid submission", () => {
    expect(validateContact(valid)).toEqual({});
  });

  it("requires name, email, subject and message", () => {
    const errors = validateContact({ website: "" });
    expect(errors.name).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.subject).toBeTruthy();
    expect(errors.message).toBeTruthy();
  });

  it("rejects malformed emails", () => {
    expect(validateContact({ ...valid, email: "nope" }).email).toBeTruthy();
    expect(validateContact({ ...valid, email: "a@b" }).email).toBeTruthy();
  });

  it("enforces message length bounds", () => {
    expect(validateContact({ ...valid, message: "too short" }).message).toBeTruthy();
    expect(
      validateContact({ ...valid, message: "x".repeat(5001) }).message,
    ).toBeTruthy();
    expect(validateContact({ ...valid, message: "x".repeat(20) })).toEqual({});
  });

  it("rejects honeypot input (bot trap)", () => {
    expect(validateContact({ ...valid, website: "http://spam.example" }).website).toBeTruthy();
  });

  it("caps name length", () => {
    expect(validateContact({ ...valid, name: "x".repeat(121) }).name).toBeTruthy();
  });
});

describe("validateAuth", () => {
  it("login requires valid email + 8+ char password", () => {
    const errors = validateAuth("login", { email: "", password: "" });
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
    expect(validateAuth("login", { email: "a@b.co", password: "12345678" })).toEqual({});
  });

  it("forgot-password skips the password rule", () => {
    expect(validateAuth("forgot-password", { email: "a@b.co" })).toEqual({});
  });

  it("signup requires a name", () => {
    const errors = validateAuth("signup", { email: "a@b.co", password: "12345678" });
    expect(errors.name).toBeTruthy();
    expect(
      validateAuth("signup", { name: "Adv", email: "a@b.co", password: "12345678" }),
    ).toEqual({});
  });
});
