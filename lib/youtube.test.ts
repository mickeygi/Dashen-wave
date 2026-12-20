import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractYouTubeId, sanitizeTags, sanitizeText, slugify } from "./youtube";

describe("extractYouTubeId", () => {
  it("parses standard watch?v= URLs", () => {
    assert.equal(extractYouTubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(extractYouTubeId("http://youtube.com/watch?v=M5QY2_8704o"), "M5QY2_8704o");
  });

  it("parses watch?v= URLs with extra params, playlists, and timestamps", () => {
    assert.equal(
      extractYouTubeId("https://www.youtube.com/watch?list=PL123&v=lTRiuFIWV54&t=90s&si=abc123"),
      "lTRiuFIWV54"
    );
    assert.equal(
      extractYouTubeId("https://m.youtube.com/watch?v=jfKfPfyJRdk&feature=youtu.be"),
      "jfKfPfyJRdk"
    );
    assert.equal(
      extractYouTubeId("https://music.youtube.com/watch?v=4xDzrJKXOOY&si=xyz"),
      "4xDzrJKXOOY"
    );
  });

  it("parses youtu.be short URLs with timestamps and params", () => {
    assert.equal(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ?t=45&si=xyz"), "dQw4w9WgXcQ");
  });

  it("parses shorts/ URLs", () => {
    assert.equal(extractYouTubeId("https://www.youtube.com/shorts/AbCdEf123_-"), "AbCdEf123_-");
    assert.equal(extractYouTubeId("https://youtube.com/shorts/AbCdEf123_-?feature=share"), "AbCdEf123_-");
  });

  it("parses embed/ and youtube-nocookie.com URLs", () => {
    assert.equal(extractYouTubeId("https://www.youtube.com/embed/M5QY2_8704o"), "M5QY2_8704o");
    assert.equal(
      extractYouTubeId("https://www.youtube-nocookie.com/embed/M5QY2_8704o?start=12"),
      "M5QY2_8704o"
    );
  });

  it("parses live/ URLs and scheme-less YouTube URLs", () => {
    assert.equal(extractYouTubeId("https://www.youtube.com/live/jfKfPfyJRdk"), "jfKfPfyJRdk");
    assert.equal(extractYouTubeId("youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(extractYouTubeId("  https://youtu.be/dQw4w9WgXcQ  "), "dQw4w9WgXcQ");
  });

  it("rejects invalid lengths, non-YouTube domains, and malformed input", () => {
    assert.equal(extractYouTubeId(""), null);
    assert.equal(extractYouTubeId("not a url"), null);
    assert.equal(extractYouTubeId("dQw4w9WgXcQ"), null); // bare ID is not a link
    assert.equal(extractYouTubeId("https://youtu.be/short123"), null); // 8 chars
    assert.equal(extractYouTubeId("https://youtu.be/toolong123456"), null); // 13 chars
    assert.equal(extractYouTubeId("https://vimeo.com/12345678901"), null);
    assert.equal(extractYouTubeId("https://example.com/watch?v=dQw4w9WgXcQ"), null);
    assert.equal(extractYouTubeId("https://youtube.com/channel/UC1234567890"), null);
    assert.equal(extractYouTubeId("javascript:alert(1)"), null);
  });
});

describe("sanitizeText & sanitizeTags", () => {
  it("strips HTML tags and trims length", () => {
    assert.equal(sanitizeText("<script>alert(1)</script> Hello <b>World</b>"), "alert(1) Hello World");
    assert.equal(sanitizeText("a".repeat(20), 5), "aaaaa");
  });

  it("deduplicates and normalizes tags", () => {
    assert.equal(sanitizeTags("Ethio-Jazz, calm, ETHIO-JAZZ,  <b>focus</b>, ,"), "ethio-jazz,calm,focus");
  });

  it("creates URL-safe slugs", () => {
    assert.equal(slugify("Simien Sunrise: Live!", "M5QY2_8704o"), "simien-sunrise-live-m5qy28");
  });
});
