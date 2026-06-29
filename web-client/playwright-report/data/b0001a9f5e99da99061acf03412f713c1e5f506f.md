# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke.spec.ts >> 메인 진입 — 검은 화면 방지 >> 페이지 이동 후에도 opacity 0에 고정되지 않는다
- Location: e2e/smoke.spec.ts:47:3

# Error details

```
Error: browserType.launch: Executable doesn't exist at /var/folders/8p/dnw_jfn17s7cdzmyzm24lhmm0000gn/T/cursor-sandbox-cache/7d8a3777ab06b224442ddc7dd32ac106/playwright/webkit-2287/pw_run.sh
╔════════════════════════════════════════════════════════════╗
║ Looks like Playwright was just installed or updated.       ║
║ Please run the following command to download new browsers: ║
║                                                            ║
║     npx playwright install                                 ║
║                                                            ║
║ <3 Playwright Team                                         ║
╚════════════════════════════════════════════════════════════╝
```