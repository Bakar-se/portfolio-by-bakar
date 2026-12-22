// The Share Card image: what LinkedIn, X and others show when a link to the
// site is shared. One design for the whole site, rendered by the
// `opengraph-image.tsx` / `twitter-image.tsx` files next to each route.

import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { SITE } from "./metadata";
import { getSiteHost } from "./utils";

export const SHARE_CARD_SIZE = { width: 1200, height: 630 };
export const SHARE_CARD_CONTENT_TYPE = "image/png";

const COLORS = {
  background: "linear-gradient(135deg, #18181b 0%, #27272a 100%)",
  text: "#fafafa",
  muted: "#a1a1aa",
  subtle: "#d4d4d8",
};

/** Bakar's photo as a data URL, for Share Cards and icons. */
export async function loadPhoto(): Promise<string> {
  const photo = await readFile(join(process.cwd(), "public", "pic.jpg"));
  return `data:image/jpeg;base64,${photo.toString("base64")}`;
}

/** Geist from Google Fonts; falls back to the default font if offline. */
async function loadFont(): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      "https://fonts.googleapis.com/css2?family=Geist:wght@700&display=swap",
    ).then((res) => res.text());
    const url = css.match(
      /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/,
    )?.[1];
    if (!url) return null;
    return await fetch(url).then((res) => res.arrayBuffer());
  } catch {
    return null;
  }
}

async function render(children: React.ReactElement) {
  const font = await loadFont();
  return new ImageResponse(children, {
    ...SHARE_CARD_SIZE,
    fonts: font
      ? [{ name: "Geist", data: font, style: "normal", weight: 700 }]
      : undefined,
  });
}

/** The site's own card: photo, name and headline. */
export async function siteShareCard() {
  const photo = await loadPhoto();
  return render(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 56,
        padding: "0 80px",
        background: COLORS.background,
        color: COLORS.text,
        fontFamily: "Geist",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo}
        alt=""
        width={240}
        height={240}
        style={{ borderRadius: 9999, border: "6px solid #3f3f46" }}
      />
      <div
        style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}
      >
        <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.05 }}>
          {SITE.name}
        </div>
        <div style={{ fontSize: 40, color: COLORS.subtle }}>
          {SITE.headline}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            marginTop: 24,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "14px 28px",
              borderRadius: 9999,
              background: COLORS.text,
              color: "#18181b",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            See my work →
          </div>
          <div style={{ fontSize: 28, color: COLORS.muted }}>
            {getSiteHost()}
          </div>
        </div>
      </div>
    </div>,
  );
}

/** A card for a Post or Case Study: what it is, its title, and who wrote it. */
export async function contentShareCard({
  kind,
  title,
  detail,
  cta,
}: {
  /** Shown top right, e.g. a Post's category or "Case Study". */
  kind: string;
  title: string;
  /** One line under the title, e.g. tags or the Stack. */
  detail?: string;
  /** The call-to-action on the card, e.g. "Read the post". Omit for none. */
  cta?: string;
}) {
  const photo = await loadPhoto();
  return render(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        background: COLORS.background,
        color: COLORS.text,
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 28,
          color: COLORS.muted,
        }}
      >
        <span>{getSiteHost()}</span>
        <span>{kind}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontSize: title.length > 60 ? 56 : 64,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        {detail ? (
          <div style={{ fontSize: 28, color: COLORS.subtle }}>{detail}</div>
        ) : null}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo}
            alt=""
            width={64}
            height={64}
            style={{ borderRadius: 9999 }}
          />
          <span style={{ fontSize: 28, color: COLORS.muted }}>
            {SITE.name} · {SITE.headline}
          </span>
        </div>
        {cta ? (
          <div
            style={{
              display: "flex",
              padding: "14px 28px",
              borderRadius: 9999,
              background: COLORS.text,
              color: "#18181b",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            {cta} →
          </div>
        ) : null}
      </div>
    </div>,
  );
}

const SCREENSHOT_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);

/**
 * An image from `content/` as a PNG data URL, given the `/content-assets/...`
 * URL the site serves it at. Reads the source file, so it works before the
 * build has mirrored assets into `public/`. The image is re-encoded as a
 * modest PNG: the card renderer can't read some JPEGs (those with camera
 * metadata) or WebP, and a smaller image renders faster. Returns null for
 * anything else, such as a generated card's URL.
 */
export async function loadContentImage(url: string): Promise<string | null> {
  const prefix = "/content-assets/";
  if (!url.startsWith(prefix)) return null;
  const path = decodeURIComponent(url.slice(prefix.length));
  if (!SCREENSHOT_EXTENSIONS.has(extname(path).toLowerCase())) return null;
  try {
    const png = await sharp(join(process.cwd(), "content", ...path.split("/")))
      .resize({ width: 1280, withoutEnlargement: true })
      .png()
      .toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

const SCREENSHOT_FRAME = { width: 640, height: 430, bar: 36 };

/**
 * A card for a Post or Project that has its own image: the title, author and
 * call-to-action on the left, and the image in a browser frame on the right.
 */
async function screenshotShareCard({
  kind,
  title,
  detail,
  cta,
  screenshot,
}: {
  kind: string;
  title: string;
  detail?: string;
  cta: string;
  screenshot: string;
}) {
  const photo = await loadPhoto();
  const frame = SCREENSHOT_FRAME;
  return render(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        background: COLORS.background,
        color: COLORS.text,
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 600,
          padding: "60px 0 60px 64px",
        }}
      >
        <span style={{ fontSize: 26, color: COLORS.muted }}>
          {getSiteHost()}
        </span>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 26, color: COLORS.muted }}>{kind}</span>
          <div
            style={{
              fontSize: title.length > 34 ? 46 : 56,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
          {detail ? (
            <div style={{ fontSize: 24, color: COLORS.subtle }}>{detail}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "14px 28px",
              borderRadius: 9999,
              background: COLORS.text,
              color: "#18181b",
              fontSize: 28,
              fontWeight: 700,
            }}
          >
            {cta} →
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              width={48}
              height={48}
              style={{ borderRadius: 9999 }}
            />
            <span style={{ fontSize: 22, color: COLORS.muted }}>
              {SITE.name} · {SITE.headline}
            </span>
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 100,
          width: frame.width,
          height: frame.height,
          display: "flex",
          flexDirection: "column",
          borderRadius: 18,
          border: "2px solid #3f3f46",
          background: "#0f0f12",
          overflow: "hidden",
          boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            height: frame.bar,
            padding: "0 16px",
            background: "#27272a",
          }}
        >
          {["#ef4444", "#eab308", "#22c55e"].map((color) => (
            <div
              key={color}
              style={{
                width: 12,
                height: 12,
                borderRadius: 9999,
                background: color,
              }}
            />
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={screenshot}
          alt=""
          width={frame.width}
          height={frame.height - frame.bar}
          style={{ objectFit: "cover", objectPosition: "top" }}
        />
      </div>
    </div>,
  );
}

/** At most this many items in a card's detail line, so it stays on one line. */
function listDetail(items: string[], max: number): string {
  return items.slice(0, max).join("  ·  ");
}

/** A Project's Share Card: with its screenshot if it has one. */
export async function projectShareCard(project: {
  title: string;
  stack: string[];
  image: string;
  hasCaseStudy: boolean;
}) {
  const kind = project.hasCaseStudy ? "Case Study" : "Project";
  const cta = project.hasCaseStudy ? "Read the case study" : "View the project";
  const screenshot = await loadContentImage(project.image);
  if (screenshot) {
    return screenshotShareCard({
      kind,
      title: project.title,
      detail: listDetail(project.stack, 3),
      cta,
      screenshot,
    });
  }
  return contentShareCard({
    kind,
    title: project.title,
    detail: project.stack.join("  ·  "),
    cta,
  });
}

/** A Post's Share Card: with its cover image if it has one. */
export async function postShareCard(post: {
  title: string;
  category: string;
  tags: string[];
  image: string;
}) {
  const screenshot = await loadContentImage(post.image);
  if (screenshot) {
    return screenshotShareCard({
      kind: post.category,
      title: post.title,
      detail: listDetail(post.tags, 3),
      cta: "Read the post",
      screenshot,
    });
  }
  return contentShareCard({
    kind: post.category,
    title: post.title,
    detail: listDetail(post.tags, 4),
    cta: "Read the post",
  });
}
