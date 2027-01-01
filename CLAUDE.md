# CLAUDE.md
Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.
**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding
**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First
**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes
**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution
**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## 5. Session Start
**Read project files before doing anything.**

At the start of every session, read in this order:
1. `CLAUDE.md` in the project root — project memory: stack, structure, decisions, known issues
2. `DEVLOG.md` — what was done recently

Do not browse the file tree, ask questions, or write code until these are read.
If any of these files don't exist yet, create them before proceeding.

---
**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due
to overcomplication, clarifying questions come before implementation rather than after mistakes,
and each new session starts with full context in under a minute.

---
## Project
Repo chứa nhiều trang web nhỏ, đẹp, cho vui. Mỗi web nằm trong một thư mục riêng ở gốc repo, không dùng chung file với nhau.

- `portfolio-luat/`: portfolio cho một bạn nữ ngành luật, tone hồng, dễ thương. HTML/CSS/JS thuần, mở `index.html` là chạy.
  Chủ trang: Nguyễn Thanh Cẩm Tiên (Su). Bé mèo trên bàn tên Khoai. Nội dung các thẻ còn là chữ tạm. Link mạng xã hội điền ở `SOCIALS` đầu `main.js`.
  Chữ trong các thẻ và lời nhắn của trò ẩn sửa trong `index.html` (khối `#card`). Không ghi năm sinh của Su vào repo (repo public).
  Hai ngôn ngữ: chữ Việt viết trong thẻ, chữ Anh ở `data-en` / `data-en-label` cùng thẻ; trong JS dùng `L(vi, en)`. Thêm chữ mới thì thêm cả hai.
  `i18n.js` ngôn ngữ, `main.js` phòng + mèo, `layout.js` xếp lại đồ cho màn dọc (kệ tường + mặt bàn, không kéo ngang), `panels.js` các thẻ, `yarn.js` cuộn len, `hunt.js` 5 dấu chân, `intro.js` màn mở đầu; nạp theo đúng thứ tự này. Con trỏ hình mèo là yêu cầu của user, giữ nguyên dù skill design khuyên tránh.

`DEVLOG.md`: 1 dòng / task, xoá entry cũ hơn 7 ngày, quá 30 dòng thì nén thành dòng tóm tắt.

## Skills & toolkits
Nguồn: https://github.com/gpaul1999/base-project-require-skills/blob/main/skills/README.md
Skill nằm trong `.claude/skills/`, tự kích hoạt theo description.
- UI landing/portfolio/redesign → `design-taste-frontend` (không dùng cho dashboard, data table).
- E2E test / browser / screenshot → `playwright-e2e` (MCP khai báo trong `.mcp.json`).
- Trước khi commit thay đổi không tầm thường → `self-review`.
- Viết tiếng Việt về code → `vietnamese-writing`.

`CLAUDE.md` này thắng gợi ý của skill khi mâu thuẫn. Cần skill chưa cài thì báo user trước.
