import { describe, expect, it } from "vitest";
import { detectImageType } from "@/server/uploads/image-type";

const bytes = (...values: number[]) => new Uint8Array(values);
const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0));

describe("detectImageType", () => {
  it("recognises JPEG, PNG and WebP by their signatures", () => {
    expect(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0, 0, 0x10))).toBe("image/jpeg");
    expect(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0))).toBe("image/png");
    expect(detectImageType(bytes(...ascii("RIFF"), 1, 2, 3, 4, ...ascii("WEBP"), 0))).toBe("image/webp");
  });

  it("rejects other content even if it claims to be an image", () => {
    expect(detectImageType(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>"))).toBe(null);
    expect(detectImageType(new TextEncoder().encode("GIF89a"))).toBe(null);
    expect(detectImageType(new TextEncoder().encode("<?php echo 1;"))).toBe(null);
    expect(detectImageType(bytes(...ascii("RIFF"), 1, 2, 3, 4, ...ascii("WAVE"), 0))).toBe(null);
  });

  it("handles empty and truncated input", () => {
    expect(detectImageType(bytes())).toBe(null);
    expect(detectImageType(bytes(0xff, 0xd8))).toBe(null);
  });
});
