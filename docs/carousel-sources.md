# Landing page photography transition

The [StoryCarousel](../components/ui/story-carousel.tsx) component layers the landing page photographs. These are adapted excerpts from publicly displayed 21st.dev demos, retrieved inside ParaDev on 1 January 2027. Each page identifies the license in its structured source metadata. No original demo photographs are distributed.

| Source on 21st.dev | Author and license | Adaptation |
| --- | --- | --- |
| [Slideshow](https://21st.dev/@youcefbnm/components/slideshow) | YoucefBnm Bnm · MIT | Kept the demo's relative container, indexed image wrappers and cover-fit photographs. The parent supplies an active index in place of the demo's service-name indicators. |
| [Animated Modal](https://21st.dev/@manuarora700/components/animated-modal) | Manu Arora · MIT | Extracted the demo's image loop, Framer Motion wrapper and scaling. Replaced hover and tap triggers with the active slide, removed random tilt and made each frame fill the container. |
| [Transition Panel](https://21st.dev/@ibelick/components/transition-panel) | Julien Thibeaut · MIT | Adapted the demo's center and exit opacity, absolute stacking and transition timing. Removed horizontal travel and delayed the outgoing fade. Reduced motion switches directly between frames. |
| [Animated Toggle Layout Container](https://21st.dev/@youcefbnm/components/animated-toggle-layout-container) | YoucefBnm Bnm · MIT | Reused [Photo](../components/ui/layout.tsx) from the [shared source register](ui-sources.md). The current photo gets priority for loading. |

## MIT license

Copyright (c) YoucefBnm Bnm, Manu Arora and Julien Thibeaut, for their respective contributions.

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
