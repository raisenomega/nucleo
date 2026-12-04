import { describe, it, expect } from "vitest";
import { hasRemote, blockImgs } from "@connectors/presentation/html-privacy";

describe("html-privacy — detección de carga remota", () => {
  it("detecta img src, url(), srcset, background=, poster y <image href>", () => {
    expect(hasRemote('<img src="https://t.co/px.gif">')).toBe(true);
    expect(hasRemote("<div style='background:url(http://t.co/x.png)'>")).toBe(true);
    expect(hasRemote('<img srcset="https://t.co/2x.png 2x">')).toBe(true);
    expect(hasRemote('<td background="https://t.co/bg.gif">')).toBe(true);
    expect(hasRemote('<video poster="https://t.co/p.jpg">')).toBe(true);
    expect(hasRemote('<svg><image href="https://t.co/s.png"/></svg>')).toBe(true);
    expect(hasRemote('<svg><image xlink:href="https://t.co/s.png"/></svg>')).toBe(true);
  });
  it("no marca contenido sin recursos remotos ni enlaces normales", () => {
    expect(hasRemote('<a href="https://ok.com">link</a>')).toBe(false);
    expect(hasRemote('<img src="data:image/png;base64,AAAA">')).toBe(false);
    expect(hasRemote("<p>texto plano</p>")).toBe(false);
  });
});

describe("html-privacy — neutralización de vectores", () => {
  it("reemplaza img src remoto por placeholder y marca data-blocked", () => {
    const out = blockImgs('<img src="https://t.co/px.gif" width="1">');
    expect(out).toContain("data-blocked");
    expect(out).not.toContain("https://t.co/px.gif");
    expect(out).toContain("data:image/svg+xml");
  });
  it("neutraliza srcset, url(), background=, poster y <image href> remotos", () => {
    expect(blockImgs('<img srcset="https://t.co/2x.png 2x">')).not.toContain("https://t.co/2x.png");
    expect(blockImgs("<div style='background:url(https://t.co/x.png)'>")).not.toContain("https://t.co/x.png");
    expect(blockImgs('<td background="https://t.co/bg.gif">')).not.toContain("https://t.co/bg.gif");
    expect(blockImgs('<video poster="https://t.co/p.jpg">')).not.toContain("https://t.co/p.jpg");
    expect(blockImgs('<image xlink:href="https://t.co/s.png"/>')).not.toContain("https://t.co/s.png");
  });
  it("conserva enlaces <a href> y recursos data: (no son rastreo)", () => {
    const html = '<a href="https://ok.com">x</a><img src="data:image/png;base64,AAAA">';
    expect(blockImgs(html)).toBe(html);
  });
});
