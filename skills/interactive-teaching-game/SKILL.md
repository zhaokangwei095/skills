---
name: interactive-teaching-game
description: Transform a literary text, including Chinese classical poetry, prose, folktales, and children's stories, into a self-contained interactive teaching-game HTML page. Use when the user asks for a text-based classroom game, plot-choice learning activity, reading-comprehension game, or an offline single-file educational web experience.
---

# Interactive Teaching Game

Create a data-driven, single-file teaching game. Keep each game run in a separate working directory; do not edit this skill folder.

## Workspace

Create these paths in the user's chosen output directory:

```
user-data/
  game_config.json
  images/
  output_game.html
```

Copy `assets/template.html` to the workspace only when customization is needed. Invoke the bundled builder from this skill folder:

```powershell
python scripts/build_game.py <workspace>/user-data/game_config.json assets/template.html <workspace>/user-data/output_game.html
```

Install Pillow only if the script reports it missing: `python -m pip install Pillow`.

## 1. Design The Learning Path

First show the proposed design in Chinese as a compact Markdown table or list. Then save it as `user-data/game_config.json`.

- Analyze genre, emotional tone, plot, speakers, and learner role.
- Create 5 to 10 connected scenes, normally 7. Use fewer only for very short source text.
- Write every scene description in Chinese, 20 to 50 characters, with 3 choices exactly.
- Set one and only one choice as correct. Incorrect choices must retain the same `next_scene_id` as the current scene; the UI will keep the learner on the scene.
- Keep choice text to 30 Chinese characters or fewer. Feedback must explain the reading or narrative evidence, not merely say correct or wrong.
- Give a correct final choice `next_scene_id: null`.
- Include one or two knowledge points and one or two discussion questions.
- Use standard valid JSON. Escape embedded double quotes, or prefer Chinese quotation marks/single quotes in content.

Use this schema:

```json
{
  "title": "游戏标题",
  "intro": "开始页简介",
  "cover_image": "images/cover.jpg",
  "start_scene_id": "1",
  "scenes": [
    {
      "id": "1",
      "text": "20到50字的场景描述。",
      "image": "images/scene1.jpg",
      "image_prompt": "画面描述，用于生成插图",
      "choices": [
        {"text": "正确选择", "next_scene_id": "2", "is_correct": true, "feedback": "说明文本依据。"},
        {"text": "干扰选择一", "next_scene_id": "1", "is_correct": false, "feedback": "说明为何不符合原文。"},
        {"text": "干扰选择二", "next_scene_id": "1", "is_correct": false, "feedback": "说明为何不符合原文。"}
      ]
    }
  ],
  "review": {
    "knowledge_points": ["知识点"],
    "discussion": ["讨论题"]
  }
}
```

## 2. Generate Visuals

Recommend one style that fits the text, and state the reason briefly. Generate one 16:9 landscape cover plus one 16:9 landscape image per scene. Reuse the same style and character descriptors in every prompt. Do not include written text, watermarks, modern props, or culturally inconsistent elements.

Save files in `user-data/images/`, then set the relative JSON paths to `images/cover.jpg` and `images/scene<ID>.jpg`. PNG, JPG, JPEG, and WebP are accepted; the builder resolves a path with the same base name and a different supported extension.

Show image previews when the environment supports it. If image generation is unavailable, ask the user to provide the image files before building.

## 3. Build And Check

Run the builder. It validates the configuration, resizes images to a maximum width of 1920px, encodes them as Base64 data URLs, and produces an offline HTML file. Treat every validation error as actionable: fix its named field or image before retrying.

Test the delivered file by opening it locally. Confirm that loading completes, the start button works, an incorrect choice retries the scene, correct choices advance, the final scene opens review, and the layout remains usable on a narrow viewport.

## 4. Deliver

Provide the absolute local link to `user-data/output_game.html` and summarize the review knowledge points and discussion questions. The generated HTML is self-contained: it can be downloaded or uploaded to any static host/CDN without a server. Upload only when the user has named an authorized destination and supplied the necessary access.

