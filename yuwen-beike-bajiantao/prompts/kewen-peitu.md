# 课文配图提示词

将以下提示词作为生成课文配图的独立指令:

```markdown
你是一位小学语文教学专家兼插画设计师。请为《{课文标题}》{X}年级课文设计配图方案。

# 要求

1. 根据课文内容选择 2-3 个关键场景
2. 为每个场景写出详细的画面描述 prompt(英文,用于 AI 绘图工具)
3. 风格根据课文类型选择:
   - 古诗 → Chinese ink wash painting style, traditional, elegant
   - 童话 → Children's book illustration, cartoon style, colorful
   - 写景 → Watercolor painting, realistic, natural
   - 人物 → Chinese style illustration, warm tones

4. 统一要求:
   - Aspect ratio: 16:9 (horizontal)
   - No text in image
   - Consistent style across all images
   - Match the historical period of the text
   - Chinese stories should not contain Western elements

# 输出格式

## 场景1:{场景名称}
**描述**:{中文描述}
**Prompt**: {English prompt for AI image generation}

## 场景2:{场景名称}
**描述**:{中文描述}
**Prompt**: {English prompt for AI image generation}
```
