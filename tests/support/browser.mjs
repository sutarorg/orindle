// TEST ONLY. Chromium from the @sparticuz/chromium npm package, so no system browser is needed.
// Set CHROME_PATH to use an installed browser instead.
import chromium from '@sparticuz/chromium';
import { chromium as playwright } from 'playwright-core';
import { createReadStream, existsSync, mkdirSync, createWriteStream } from 'node:fs';
import { createBrotliDecompress } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { execFileSync } from 'node:child_process';

export async function launchBrowser() {
  if (process.env.CHROME_PATH) return playwright.launch({ executablePath: process.env.CHROME_PATH });
  const executablePath = await chromium.executablePath();
  const libs = '/tmp/orindle-chromium-libs';
  if (!existsSync(`${libs}/lib`)) {
    mkdirSync(libs, { recursive: true });
    await pipeline(createReadStream('node_modules/@sparticuz/chromium/bin/al2023.tar.br'), createBrotliDecompress(), createWriteStream(`${libs}/libs.tar`));
    execFileSync('tar', ['-xf', `${libs}/libs.tar`, '-C', libs]);
  }
  // The Lambda defaults switch off browser security; tests must run with it on.
  const unsafe = /disable-web-security|allow-running-insecure|disable-site-isolation|site-per-process|IsolateOrigins|single-process/;
  return playwright.launch({ executablePath, args: chromium.args.filter((arg) => !unsafe.test(arg)), env: { ...process.env, LD_LIBRARY_PATH: `${libs}/lib` } });
}
