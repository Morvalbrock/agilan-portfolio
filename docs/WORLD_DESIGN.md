# World design and character brief

## Visual references
- Original photograph: ../reference-assets/character/agilan-original-photo.webp
- Generated miniature reference sheet: ../reference-assets/character/agilan-character-sheet.png
Use the image sheet as art direction, not a texture atlas or rig. Match visible face, beard, hairstyle, cream sweatshirt, olive cargo trousers, white sneakers; avoid inventing facial details. Keep both references local and private. Create an original stylized avatar with a friendly proportion and recognizable silhouette.

## Proposed coordinate plan
All coordinates in world units, Y up; character ground plane X/Z. These are design starting points, adjust based on collision and camera tests.

| Chapter | X | Z | Landmark | Dialogue |
|---|---:|---:|---|---|
| Home | 0 | 0 | House/garden | Hey! I'm Agilan. Come with me and explore my journey. |
| Education | 10 | -8 | College | This is where my interest in technology began. |
| Career | 22 | -6 | Office | Here is where I turned my interest in coding into a professional career. |
| Skills | 30 | 6 | Lab | These are the tools I use to solve problems. |
| Projects | 42 | 0 | Tech campus | Every project taught me something new. |
| AI | 52 | -9 | Innovation lab | I'm exploring AI-driven software development. |
| Achievements | 63 | -4 | Garden | Let me share the milestones of my journey. |
| Contact | 72 | 5 | Contact station | Thanks for exploring my world. Let's build something meaningful together. |

Keep path clear, buildings offset from points, interactive triggers near entrances. Use a curved trail with safe widths, small bridges, signs, repeated foliage and original landscaping. Provide enough negative space for UI. Avoid excessively bright colors and busy particles.

## Story beats
Intro zoom → wave → scroll forward → walk → chapter arrival → stop / turn → dialogue & text panel → continue journey. Reverse scroll should face opposite travel direction. On chapter click, scroll to target in guided mode; free mode may travel along validated path or select a marker for controlled movement.

## Character implementation
Procedural MVP: group with head/torso/limb pivots, rounded or low-poly silhouette, hair and beard mesh, cream top, olive trousers, white shoes; small facial features. Animate walking with opposite swinging arms/legs, run with greater frequency, idle breathing, wave with raised arm, talk subtle head/arm gesture, sit and celebrate with reasonable transitions. Later implement skinned mesh using standard glTF clips; normalize scale, ground offset, orientation, and names. Use a model adapter so procedural and rigged versions share the same controller.

## Art generation prompt
Original stylized miniature Indian male software developer, based solely on supplied Agilan reference photographs, short black hair and beard, cream textured sweatshirt, olive cargo trousers, white sneakers, friendly face, front/side/back consistent model sheet, clean neutral stage, game-ready proportions, riggable topology. No brand marks. Create actual GLB via modeling/rigging rather than treating an image as a 3D model.

World prompt: original modular low-poly technology town with winding green pathways, home, college, IT office, software labs, tiny trees, understated signage, warm daylight and subtle shadows, consistent scale, isometric composition, no copyrighted models or logos.
