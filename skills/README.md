# Skills

五份独立的设计 Skill。每份都是 `SKILL.md`，包含 YAML frontmatter、tokens、导航、动画、组件片段、反模式与验收清单。

## 使用

OpenCode / Claude Code 之类的工具通常从 `.opencode/skills/<name>/SKILL.md` 或 `.claude/skills/<name>/SKILL.md` 读取。把对应目录复制进去即可：

```bash
mkdir -p .opencode/skills
cp -R skills/canary .opencode/skills/canary-phi
cp -R skills/canary-pro .opencode/skills/canary-pro-glass
cp -R skills/astra-alpha .opencode/skills/astra-alpha-3d
cp -R skills/stairs .opencode/skills/stairs-paper
cp -R skills/campus-tcg .opencode/skills/campus-tcg-gilded
```

也可以直接把 `SKILL.md` 作为上下文交给编码代理。每份都按“先读 tokens，再读导航/动效，最后看反模式”的顺序组织。

## 注意

- 目录名与 frontmatter 的 `name` 不必相同，但建议保持一致。
- 这些 Skill 不包含可执行代码，只包含设计约束与代码片段；可运行样例在 `../components/`。
- 来源与授权见根目录 `NOTICE.md`。
