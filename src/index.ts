import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { writeFile, readFile, unlink, mkdtemp, readdir, stat, rm, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { html } from "./html.js";

const DATA_DIR = process.env.DATA_DIR || "/data";
const CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // every hour
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000; // 3 days

const execFileAsync = promisify(execFile);

const app = new Hono();

app.get("/", (c) => {
  return c.html(html);
});

app.post("/lock", async (c) => {
  const body = await c.req.parseBody();
  const file = body["pdf"] as File;
  const mode = body["mode"] as string;
  const userPassword = (body["userPassword"] as string) || "";

  if (!file || !file.name.endsWith(".pdf")) {
    return c.json({ error: "Please upload a valid PDF file" }, 400);
  }

  const dir = await mkdtemp(join(DATA_DIR, "pdflock-"));
  const inputPath = join(dir, "input.pdf");
  const outputPath = join(dir, "output.pdf");
  const ownerPassword = randomBytes(32).toString("hex");

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(inputPath, buffer);

    const args: string[] = [
      inputPath,
      "--encrypt",
    ];

    if (mode === "password") {
      // Password protect: user needs password to open + editing restricted
      args.push(
        userPassword,          // user password (required to open)
        ownerPassword,         // owner password (required to change permissions)
        "256",                 // 256-bit AES encryption
        "--print=full",
        "--modify=none",
        "--extract=n",
        "--annotate=n",
        "--assemble=n",
        "--",
        outputPath
      );
    } else {
      // Lock only: no password to open, but editing is restricted
      args.push(
        "",                    // empty user password (no password needed to open)
        ownerPassword,         // owner password (prevents permission changes)
        "256",                 // 256-bit AES encryption
        "--print=full",
        "--modify=none",
        "--extract=n",
        "--annotate=n",
        "--assemble=n",
        "--",
        outputPath
      );
    }

    await execFileAsync("qpdf", args);

    const outputBuffer = await readFile(outputPath);
    const fileName = file.name.replace(/\.pdf$/i, "-locked.pdf");

    // Cleanup temp dir
    await rm(dir, { recursive: true, force: true }).catch(() => {});

    return new Response(outputBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (err: any) {
    // Cleanup on error
    await rm(dir, { recursive: true, force: true }).catch(() => {});
    console.error("qpdf error:", err.stderr || err.message);
    return c.json({ error: "Failed to process PDF. Make sure the file is a valid PDF." }, 500);
  }
});

app.post("/unlock", async (c) => {
  const body = await c.req.parseBody();
  const file = body["pdf"] as File;
  const password = (body["unlockPassword"] as string) || "";

  if (!file || !file.name.endsWith(".pdf")) {
    return c.json({ error: "Please upload a valid PDF file" }, 400);
  }

  const dir = await mkdtemp(join(DATA_DIR, "pdflock-"));
  const inputPath = join(dir, "input.pdf");
  const outputPath = join(dir, "output.pdf");

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(inputPath, buffer);

    const args: string[] = ["--decrypt"];
    if (password) {
      args.push("--password=" + password);
    }
    args.push(inputPath, "--", outputPath);

    await execFileAsync("qpdf", args);

    const outputBuffer = await readFile(outputPath);
    const fileName = file.name.replace(/\.pdf$/i, "-unlocked.pdf");

    await rm(dir, { recursive: true, force: true }).catch(() => {});

    return new Response(outputBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (err: any) {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
    const msg = (err.stderr || err.message || "").toLowerCase();
    if (msg.includes("invalid password")) {
      return c.json({ error: "Wrong password. Please provide the correct password to unlock this PDF." }, 400);
    }
    console.error("qpdf unlock error:", err.stderr || err.message);
    return c.json({ error: "Failed to unlock PDF. It may not be encrypted or the file is invalid." }, 500);
  }
});

// Cleanup files older than 3 days from the data directory
async function cleanup() {
  try {
    const entries = await readdir(DATA_DIR);
    const now = Date.now();
    for (const entry of entries) {
      const fullPath = join(DATA_DIR, entry);
      try {
        const s = await stat(fullPath);
        if (s.isDirectory() && entry.startsWith("pdflock-") && now - s.mtimeMs > MAX_AGE_MS) {
          await rm(fullPath, { recursive: true, force: true });
          console.log(`Cleaned up: ${entry}`);
        }
      } catch {}
    }
  } catch (err) {
    console.error("Cleanup error:", err);
  }
}

async function start() {
  await mkdir(DATA_DIR, { recursive: true });
  cleanup();
  setInterval(cleanup, CLEANUP_INTERVAL_MS);

  const port = parseInt(process.env.PORT || "3000");
  console.log(`PDF Locker running on http://localhost:${port}`);
  serve({ fetch: app.fetch, port });
}

start();
