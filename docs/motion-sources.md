# MaterialMatch interaction sources

All three excerpts are in [components/ui/reveal.tsx](../components/ui/reveal.tsx). The source came from the public demo blocks on 21st.dev, retrieved directly from ParaDev. Each page identifies the author and MIT license in its SoftwareSourceCode metadata. The published examples include the animation code itself. The surrounding background and circular typography components are unused.

| Export | 21st.dev page and author | Source excerpt and application |
| --- | --- | --- |
| ArrowButton | [Button with animated arrow](https://21st.dev/@originui/components/button/button-with-animated-arrow), Origin UI, MIT | Adapted the grouped button and moving ArrowRight into a landing page action. Kept the arrow and stroke width, applied the shared Button tokens and offered the diagonal swap below as an alternative. |
| ArrowSwap | [Circular Text](https://21st.dev/@goosen-x/components/gooseui-circular-text), Dmitry, GooseUI, MIT | Extracted the clipped pair of ArrowUpRight icons in the hero link. Sized the circular container to the parent action and inherited its colors. Added keyboard focus support to both arrow treatments and suppressed movement for reduced motion. |
| Reveal | [Lamp](https://21st.dev/@tkachukkateryna14/components/lamp), Kateryna Tkachuk, MIT | Extracted the headline's Framer Motion in-view transition for landing page content. The wrapper lets the caller choose the heading level. It runs once, starts at 90% opacity and moves 12 pixels over 520 milliseconds. Reduced motion shows content in place. |

The [core source register](ui-sources.md) covers Button, ArrowRight, ArrowUpRight and the Lucide and Feather notices.

## Verification

SHA-256 digests of the UTF-8 demo source in each 21st.dev preformatted block, stripped of syntax markup and decoded for HTML entities.

| Source | Digest |
| --- | --- |
| Button with animated arrow | `2d694b8a95acca78e94ee048190f03dacadc26c6e0e2a76ad21c03ab18fbe52f` |
| Circular Text | `9fb13c8e64864faecc6ef4f246b493763349333c80f74f84fc17572f5ffa88aa` |
| Lamp | `b3f4a5204510c16fd73b436a7be313b9a0ab331f210dc6b7086d470fe36d24f6` |

## MIT notices

[GooseUI license](https://github.com/goosen-x/gooseui/blob/main/LICENSE) and [Origin UI license](https://github.com/origin-space/originui/blob/main/LICENSE). Lamp credits Kateryna Tkachuk in its 21st.dev listing.

```
MIT License

Copyright (c) 2024 GooseUI
Copyright (c) 2025 coss.com and Origin UI
Lamp demo by Kateryna Tkachuk

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
