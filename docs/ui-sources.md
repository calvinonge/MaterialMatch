# MaterialMatch UI provenance

The [shared UI folder](../components/ui) contains the sourced controls. [index.ts](../components/ui/index.ts) re-exports the core controls. The storefront imports the motion components directly. The CSS files hold marketplace layout and theme rules. The feature files supply content, routes, state, data bindings, validation and accessibility behavior.

## How the sources were obtained

The initial unauthenticated registry request returned HTTP 403. Public 21st.dev component pages exposed demo JSX, including standalone implementations. After sign-in, the official 21st CLI provided component code and SVGs in this ParaDev workspace. CLI numbers below are the numeric arguments to `npx -y @21st-dev/cli@latest find ID --json`. A Demo entry uses code from the public page's demo source block. The individual component pages listed MIT in their SoftwareSourceCode JSON-LD. The separate site capture has its own record below. The fingerprints at the end identify the source text before adaptation.

## Storefront sources

The following sources were retrieved directly in the ParaDev workspace. The linked records include exact excerpts or descriptions of the adaptations, authors, licenses and notices.

| Local file and exports | 21st.dev source | Author and license | Use and changes |
| --- | --- | --- | --- |
| [reveal.tsx](../components/ui/reveal.tsx) · Reveal | [Lamp](https://21st.dev/@tkachukkateryna14/components/lamp) | Kateryna Tkachuk · MIT | The in-view heading transition introduces feature copy and guide steps. Reduced motion skips travel. |
| [reveal.tsx](../components/ui/reveal.tsx) · ArrowSwap | [Circular Text](https://21st.dev/@goosen-x/components/gooseui-circular-text) | Dmitry, GooseUI · MIT | The clipped arrow pair follows button or link focus and hover on feature actions, categories and footer links. |
| [reveal.tsx](../components/ui/reveal.tsx) · ArrowButton | [Button with animated arrow](https://21st.dev/@originui/components/button/button-with-animated-arrow) | Origin UI · MIT | Shared Button theme and an option to use ArrowSwap in the guide and banner. [Motion source records and notices](motion-sources.md) |
| [story-carousel.tsx](../components/ui/story-carousel.tsx) · StoryCarousel | [Slideshow](https://21st.dev/@youcefbnm/components/slideshow), [Animated Modal](https://21st.dev/@manuarora700/components/animated-modal), [Transition Panel](https://21st.dev/@ibelick/components/transition-panel) | YoucefBnm Bnm, Manu Arora, Julien Thibeaut · MIT | Banner and guide use Slideshow image layers with Photo, Animated Modal scale and Transition Panel opacity. No autoplay. [Carousel source records and notices](carousel-sources.md) |
| [icon.svg](../app/icon.svg) · MaterialMatch mark | [Layers](https://21st.dev/community/icons?icon=18b5625a-47c8-42cd-9215-97f51f2bf578) | AnimateIcons / Lucide · ISC and Feather MIT notices below | Repeated, recolored and rotated the upper sheet path to form a sprout. Used in the header, footer and favicon. |

[Brand styling](../app/brand.css) sets the type, palette, layout and responsive breakpoints. DM Sans Variable and Instrument Serif in regular and italic are served locally via Fontsource under the [DM Sans](fonts/dm-sans.txt) and [Instrument Serif](fonts/instrument-serif.txt) SIL Open Font Licenses. [Photograph credits](story-photos.md) cover the new stock images.

## Craft gallery from 21st.dev Sites

[Shipped with Framer](https://21st.dev/community/sites/www.framer.com?section=07-section) · Framer, captured by 21st.dev. I retrieved the complete ZIP from the supplied 21st.dev attachment and compared the result with the [captured screenshot](https://assets.21st.dev/sites-v1/published/1566eee339830d3daa70a94d8502ace04a393cae2fdb357d3baeda4b1ebc0cde/07-section/original.png). The site entry and the four section files contained no explicit license notice. The MIT notices for other components apply only to those components. Confirm reuse terms for the capture before public distribution.

The project contains all four files from `src/section/` under [src/sections/shipped-with-framer](../src/sections/shipped-with-framer). It omits the Vite scaffold. These SHA-256 values identify the original files in the ZIP before adaptation.

| Local file | Changes | Source digest |
| --- | --- | --- |
| [App.jsx](../src/sections/shipped-with-framer/App.jsx) | Preserved two opposite ShowcaseStrips, six alternating cards in each row and three copies. Uses Header, Heading, Text, Photo, Button, A and ArrowUpRight from the source register. Uses Framer Motion for visibility and reduced motion. The stock link opens /browse. | `4588a4c114b6b520fa965af9a7825d943099121c59ad945cb4bdb654f9a01f60` |
| [assets.json](../src/sections/shipped-with-framer/assets.json) | Replaced site previews with local [craft photographs](story-photos.md), alt text, focal points and four editorial captions. | `264f9ce8f92a71a216a728fbdd99657d84deba115a162083d1f4e910ec495ec6` |
| [main.jsx](../src/sections/shipped-with-framer/main.jsx) | Replaced the standalone React mount with a Next.js client wrapper. Both the About introduction and the unfiltered storefront use this entry. | `209d11cb835d47db03844ca394b4ed1c7a927e1994118c24dacfe56241024739` |
| [style.css](../src/sections/shipped-with-framer/style.css) | Kept the responsive sizes, 10px gutters, linear timing and reverse motion. Scoped the reset and component styles with @scope, isolated the wrapper, renamed keyframes, restored photo sizing and used the local MaterialMatch fonts and palette. Added a manually scrollable reduced-motion layout. | `2926644db26f3b82893fc880fab0cb1c2cd874b7ac9c4cd351b8010914dee987` |

## Building blocks

| Local file and exports | 21st.dev source | Author and license | Used for | Changes |
| --- | --- | --- | --- | --- |
| [controls.tsx](../components/ui/controls.tsx) · Button and cn, Input with leftIcon, Label | [Dialog](https://21st.dev/@wensity/components/dialog) · Demo | Wensity Labs · MIT | All actions and form controls | Extracted complete demo controls. Unified field sizes, disabled states, focus and colors. Dropped the extra wrapper for fields without an icon. |
| [controls.tsx](../components/ui/controls.tsx) · Button variants and sizes | [Button](https://21st.dev/@shadcn/components/button) · CLI 1323 | shadcn · MIT | Primary and secondary actions, text links and icon controls | Combined size and color choices with the Wensity button. Default type is button. |
| [controls.tsx](../components/ui/controls.tsx) · Loader, Button loading state | [Form](https://21st.dev/@coss.com/components/form) · Demo | coss · MIT | Authentication and request activity | Kept the accessible Loader2Icon and disabled state, showing the label while busy. |
| [controls.tsx](../components/ui/controls.tsx) · Input file styles | [Input](https://21st.dev/@originui/components/input) · CLI 167 | Origin UI · MIT | Supplier file selector | Merged the file button styles into the Wensity input and bound native multiple files. |
| [controls.tsx](../components/ui/controls.tsx) · Input checkbox | [Dialog](https://21st.dev/@azabroflovski/components/dialog) · Demo | azabroflovski · MIT | Wood rotation filter | Extracted the native checkbox and themed its accent and size. |
| [controls.tsx](../components/ui/controls.tsx) · Textarea | [Textarea](https://21st.dev/@shadcn/components/textarea) · CLI 1281 | shadcn · MIT | Defects, description and private pickup notes | Shared field styling and React ref props. Resizes vertically. |
| [controls.tsx](../components/ui/controls.tsx) · Select | [Select (Native)](https://21st.dev/@originui/components/select-native) · CLI 262 | Origin UI · MIT | Sort, pickup area, categories, demo account, pickup windows and units | Kept the browser select and options. Used the sourced ChevronDown icon. Changed height and border tokens. |
| [controls.tsx](../components/ui/controls.tsx) · Form | [Card](https://21st.dev/@shadcn/components/card) · Demo | shadcn · MIT | All native forms | Extracted the form element from CardWithForm. Accepts caller fields, validation and submit logic. |
| [layout.tsx](../components/ui/layout.tsx) · Shell and A | [Sidebar](https://21st.dev/@shadcn/components/sidebar) · Demo | shadcn · MIT | Application content and anchor navigation | Extracted the main region and menu anchor from SidebarDemo. Changed the layout to a top bar. |
| [layout.tsx](../components/ui/layout.tsx) · Header and Avatar | [Live Preview Form](https://21st.dev/@dhxwhy/components/live-preview-form) · Demo | DHxWhy · MIT | Header and profile imagery | Extracted header and image parts. Removed animation and demonstration data. |
| [layout.tsx](../components/ui/layout.tsx) · Nav | [Navigation menu](https://21st.dev/@shadcn/components/navigation-menu) · CLI 808 | shadcn · MIT | Main route navigation | Kept the Radix NavigationMenu Root through its umbrella export, with direct children for a flat menu. |
| [layout.tsx](../components/ui/layout.tsx) · Heading and Text | [Typography](https://21st.dev/@bysages/components/typography) · CLI 37262 | bysages · MIT | Titles, descriptions, labels and helper text | Changed heading tags to semantic levels. Retained typography scope and parts. Theme typography replaces style injection. |
| [layout.tsx](../components/ui/layout.tsx) · Card | [Card](https://21st.dev/@mahmoudilyan/components/card) · CLI 45624 | Mahmoud Ilyan · MIT | Stock tiles, editor sections, pickup records and empty states | Changed color tokens, radius and shadow. The base card accepts compositions as children. |
| [layout.tsx](../components/ui/layout.tsx) · Photo | [Animated Toggle Layout Container](https://21st.dev/@youcefbnm/components/animated-toggle-layout-container) · Demo | YoucefBnm Bnm · MIT | Material images and thumbnails, gallery, preview and inventory | Extracted the product image from the shop grid, required alt text and allowed local photo URLs. Removed product demo data and transitions. |
| [layout.tsx](../components/ui/layout.tsx) · Skeleton | [Skeleton](https://21st.dev/@shadcn/components/skeleton) · CLI 1588 | shadcn · MIT | Loading placeholder | Animation limited to motion-safe settings. Hidden from screen readers. |
| [layout.tsx](../components/ui/layout.tsx) · Separator | [Separator](https://21st.dev/@shadcn/components/separator) · CLI 1556 | shadcn · MIT | Shared divider primitive | Same Radix primitive through its umbrella export with themed border. |
| [badge.tsx](../components/ui/badge.tsx) · Badge | [Badge](https://21st.dev/@mahmoudilyan/components/badge) · CLI 45647 | Mahmoud Ilyan · MIT | Match counts, inventory states, photo labels and pickup status | Uses a span for inline status. Added theme padding, type scale and color tokens. |
| [alert.tsx](../components/ui/alert.tsx) · Alert | [Alert](https://21st.dev/@shadcn/components/alert) · CLI 1170 | shadcn · MIT | Feedback, validation, errors and retry messages | Kept role and variants. Mapped colors to the marketplace and removed unused title and description wrappers. |
| [dialog.tsx](../components/ui/dialog.tsx) · Dialog, Portal, Overlay, Close, Trigger, Content, Header, Footer, Title, Description | [Dialog](https://21st.dev/@shadcn/components/dialog) · CLI 1248 | shadcn · MIT | Filters, sign-in, account switch, confirmation and review | Kept Radix semantics, portal, focus and dismiss behavior. Added return focus for programmatic openers, scroll limits, phone margins and a larger close target. Removed transitions. |
| [controls.tsx](../components/ui/controls.tsx) · Upload composition with Input, Photo, Button, X | [useImageUpload](https://21st.dev/@originui/components/use-image-upload) · Demo | Origin UI · MIT | Supplier photo picker, per-image preview and removal in components/supplier.tsx | Adapted the demo control arrangement to multiple images and server URLs. The supplier owns validation, upload, retry and deletion. |

## Icons supplied by the components

Each import in [icons.tsx](../components/ui/icons.tsx) below appears in a 21st.dev source block. [dialog.tsx](../components/ui/dialog.tsx) also keeps X from the dialog source. [controls.tsx](../components/ui/controls.tsx) uses the sourced ChevronDown and Loader2Icon. Some exports are available but unused. Lucide's ISC and Feather MIT notices are included below.

| Local file and exports | 21st.dev source | Author and demo license | Intended use | Changes |
| --- | --- | --- | --- | --- |
| [icons.tsx](../components/ui/icons.tsx) · Search, User, Calendar | [Sidebar](https://21st.dev/@shadcn/components/sidebar) · Demo | shadcn · MIT | Search, account and pickup dates | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Heart | [Lucide Icon Drawer](https://21st.dev/@oldkong88/components/lucide-icon-drawer/icon-drawer-with-lucide-and-anime-js) · Demo | SEONG HUN · MIT | Saved state | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Plus, LogOut | [Dropdown Menu](https://21st.dev/@shadcn/components/dropdown-menu) · Demo | shadcn · MIT | Add and account actions | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · ArrowLeft, ArrowRight | [Pagination](https://21st.dev/@originui/components/pagination/with-ghost-buttons) · Demo | Origin UI · MIT | Editor and listing navigation | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · ArrowUpRight | [Command](https://21st.dev/@originui/components/command) · Demo | Origin UI · MIT | Navigation | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · ChevronDown | [Breadcrumb](https://21st.dev/@shadcn/components/breadcrumb) · Demo | shadcn · MIT | Select indicator | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Check | [Card](https://21st.dev/@shadcn/components/card) · Demo | shadcn · MIT | Confirmation | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · X, ImagePlus, Upload, Trash2 | [useImageUpload](https://21st.dev/@originui/components/use-image-upload) · Demo | Origin UI · MIT | Close, clear and photo controls | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Clock | [Select (Native)](https://21st.dev/@originui/components/select-native/select-with-icon-native) · Demo | Origin UI · MIT | Pickup time | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Box | [Tabs](https://21st.dev/@originui/components/tabs/rounded-with-icons) · Demo | Origin UI · MIT | Stock | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Brush, Scissors, SwatchBook | [Radio Group](https://21st.dev/@originui/components/radio-group/with-grid) · Demo | Origin UI · MIT | Category artwork options | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · ListFilter, Filter, ChevronLeft, ChevronRight | [Table](https://21st.dev/@originui/components/table/example-of-a-more-complex-table-made-with-tan-stack-table) · Demo | Origin UI · MIT | Filter and navigation options | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Copy | [Dialog](https://21st.dev/@shadcn/components/dialog) · Demo | shadcn · MIT | Share | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Archive | [Button](https://21st.dev/@originui/components/button/button-with-icon) · Demo | Origin UI · MIT | Inventory action option | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Bookmark | [Button](https://21st.dev/@originui/components/button) · Demo | Origin UI · MIT | Saved action option | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · Mail | [Button](https://21st.dev/@shadcn/components/button) · Demo | shadcn · MIT | Email action option | Retained Lucide imports with caller-provided size and color. |
| [icons.tsx](../components/ui/icons.tsx) · AlertCircle | [Alert](https://21st.dev/@shadcn/components/alert) · Demo | shadcn · MIT | Alert option | Retained Lucide imports with caller-provided size and color. |

## Catalog SVGs

[icons.tsx](../components/ui/icons.tsx) contains SVG source returned by the CLI for the linked individual icon IDs. The React adaptations camel-case SVG attributes, default to decorative icons and expose size, color and stroke width. Source family Lucide, licensed under ISC with Feather-derived shapes covered by MIT. The 21st.dev CLI names the source set as shown below. It does not attach a separate license field to these SVG results.

| 21st.dev icon | Source set | Intended use |
| --- | --- | --- |
| [FileText](https://21st.dev/community/icons?icon=03f9d544-b3da-4758-ac61-a2cf7d2dcf9e) | AnimateIcons / Lucide | Paper option |
| [Grid2X2](https://21st.dev/community/icons?icon=e4b76a9e-12b0-4642-bfeb-55a4a53032e6) | Lucide | All materials |
| [Layers](https://21st.dev/community/icons?icon=18b5625a-47c8-42cd-9215-97f51f2bf578) | AnimateIcons / Lucide | MaterialMatch mark |
| [List](https://21st.dev/community/icons?icon=9dfaf844-5d3a-4d73-b92f-d19bfd90c6cf) | AnimateIcons / Lucide | List option |
| [MapPin](https://21st.dev/community/icons?icon=17edc76e-5fbd-43da-b272-38cc649a8ab4) | AnimateIcons / Lucide | Pickup area |
| [Menu](https://21st.dev/community/icons?icon=a581ca89-11bb-4abf-aea1-c4016fb971fc) | AnimateIcons / Lucide | Navigation option |
| [Package](https://21st.dev/community/icons?icon=3a088735-924e-415a-8f70-9ba3a54762e1) | AnimateIcons / Lucide | Inventory |
| [Share2](https://21st.dev/community/icons?icon=4c4fc690-f508-4a96-b29d-6f9a4761c148) | Lucide | Share listing |
| [SlidersHorizontal](https://21st.dev/community/icons?icon=333257a7-a19f-44c1-8478-5a3dcb17cedf) | AnimateIcons / Lucide | Filters |
| [Spool](https://21st.dev/community/icons?icon=21f7d13c-264f-4aff-a27f-6eb900dc3f82) | Lucide | Fabric option |
| [Store](https://21st.dev/community/icons?icon=bbe92513-4702-48b4-a5bb-c2da75f9f4e3) | AnimateIcons / Lucide | Supplier area |
| [Trees](https://21st.dev/community/icons?icon=94658349-4820-4a03-9e37-0300ac01cbe5) | Lucide | Wood option |

## Feature compositions

| Local feature | Sourced parts |
| --- | --- |
| [Marketplace](../components/marketplace.tsx) | Shell, Header, A and Nav organize all pages. Brand, Buttons, Text, Heart, Package, Store, MapPin, Plus and User cover navigation and actions. The startup state uses Skeleton, network and configuration errors use Alert, Button and X, and protected or missing routes use Empty. |
| [Brand and ShopFooter](../components/story.tsx) | A and Photo with the MaterialMatch mark. The footer adds A with ArrowSwap. |
| [ShopBanner](../components/story.tsx) | StoryCarousel, Reveal, Heading, Text, ArrowButton, Separator, Button, ArrowLeft and ArrowRight. The feature tracks the collection and destination. |
| [About](../components/story.tsx) | CraftShowcase follows the introduction. Intro uses Reveal, Heading, MapPin, Text, Photo, ArrowButton and Button. Two Buttons switch the guide copy, Reveals and StoryCarousel. Category links use Card, A, Photo, Heading, Text and ArrowSwap with active listing counts. The closing section uses Photo, Reveal, Heading, Text and ArrowButton. |
| [Common](../components/common.tsx) | Modal uses Dialog, DialogContent, DialogHeader, DialogTitle and DialogDescription. Empty states use Card, Heading, Text and Button. |
| [Access](../components/access.tsx) | Demo and Clerk use Modal, Form, Input, Select, Label, Button with Loader, Text, Alert and ArrowRight. Clerk supplies identity and any required provider challenge. |
| [Browse](../components/browse.tsx) | CraftShowcase follows the unfiltered storefront inventory. Search uses Input and Search. Category selection uses Button with Photo or Grid2X2. Filters use Modal, Form, Label, Input including browser date and checkbox inputs, Select, Text and Button. Sort uses Select. The results and saved page use Card, A, Photo, Badge, Heading, Text, Button, Heart, MapPin and Calendar. |
| [Supplier](../components/supplier.tsx) | Profile and editor use Card, Heading, Text, Form, Label, Input including browser date, time and file inputs, Textarea, Select, Alert and Button. The photo section adds Photo, Badge and X. Actions include the ArrowLeft, ArrowRight and Plus icons. Inventory uses Card, Heading, Text, Badge, Photo, Button and Alert. Preview reuses buyer detail. |
| [Detail](../components/detail.tsx) | The gallery combines Photo with a Button and Photo for each thumbnail. Heading, Badge, Text, Separator, Store, MapPin and Calendar present condition, materials and pickup information. Share uses Button with Share2 or Check and a read-only Input fallback. Requests use Label, Select, Input, Button, Modal and Alert. Unavailable links include the browse grid. |
| [Pickups](../components/pickups.tsx) | Both sides use Card, Photo, Heading, Badge, Text, Clock, MapPin and Alert. Confirmations use Modal and Button. Empty records use Empty or Text. |

## Independent route review

[Accessibility checks](../tests/accessibility.spec.ts) cover desktop and mobile states at 1280 × 900, 320 × 640 and 320 × 690 with reduced motion enabled. The audit runs axe-core rules tagged WCAG A and AA, checks loaded images and horizontal scrolling, and exercises keyboard opening, focus, dismissal and retry.

| Routes | Reviewed states |
| --- | --- |
| `/`, `/about`, `/browse` | Four banner slides, two moving gallery rows, keyboard scrolling, both guide states, category links, supplier sign-in prompt, unfiltered shop and narrow viewport |
| `/`, filtered URLs and `/saved` | Loading, stock, size filters, empty results, saved inventory, sign-in from Save, failure and retry |
| `/material/:id`, unknown paths | Mixed bundle, gallery, individual packs, sign-in returning to review, missing listing and unknown route |
| `/pickups`, `/sell` | Buyer and supplier screens, signed-out prompt |
| `/new`, `/edit/:id`, `/duplicate/:id` | Signed-out prompt, profile creation, new listing, edit, duplicate, denied edit |
| Authentication | Demo sign-in and separate buyer and supplier states. Clerk email, challenge and error branches reviewed in code only. Live Clerk testing requires keys. |

[Source checks](../tests/ui-sources.test.ts) scan feature JSX for direct controls and icon libraries, render every icon and check form semantics. These checks complement manual comparison of shared components with upstream source. They do not certify full accessibility compliance.

## Source verification

The CLI rows fingerprint the UTF-8 `componentCode` string. The demo rows fingerprint the visible preformatted source with highlighting markup removed and HTML entities decoded. Each row uses SHA-256. A later upstream revision can change the result.

| 21st.dev page | Retrieval | Fingerprint |
| --- | --- | --- |
| [wensity/dialog](https://21st.dev/@wensity/components/dialog) | Demo | `b6f1e175d01312997d68977bec456880f3a5030e702a8235e1ee9faf8eb611df` |
| [shadcn/button](https://21st.dev/@shadcn/components/button) | CLI 1323 | `d88fa4cd3b449a408457386c63413a9217b0142bd0c1b9482fcb4c28b0854acb` |
| [coss.com/form](https://21st.dev/@coss.com/components/form) | Demo | `8629f64417462078e59c6fc4f9ee4b5c512d34e238242005cf7648cf1bb51a5d` |
| [originui/input](https://21st.dev/@originui/components/input) | CLI 167 | `dafe5ab09b470c1ea2954390397721a39c7cb5d722b6cd9c8a2a57ee2823c889` |
| [azabroflovski/dialog](https://21st.dev/@azabroflovski/components/dialog) | Demo | `5e954d3cdd6de213296ceadbaa24133055e6dff3c89c97cc516eced2faf6717d` |
| [shadcn/textarea](https://21st.dev/@shadcn/components/textarea) | CLI 1281 | `e988ed61d99caee435886f508920e5bf3fa04bd196b652aa2b84acae16268f09` |
| [originui/select-native](https://21st.dev/@originui/components/select-native) | CLI 262 | `1e4f54925f738fdf36eca3df2e3dcd4e5651ec0e46432384adf5c441249fa3d9` |
| [shadcn/card](https://21st.dev/@shadcn/components/card) | Demo | `67aaae9f3a06bca26d26aaa8c48e6b1b3b602b6a9ed3c234add05df381072089` |
| [shadcn/sidebar](https://21st.dev/@shadcn/components/sidebar) | Demo | `8dce4ab958d809b3809462e2872efb7df0d4724cc154b97e44e6824c67628594` |
| [dhxwhy/live-preview-form](https://21st.dev/@dhxwhy/components/live-preview-form) | Demo | `063e02ccfb6ed1e0d080d36e82230352178bad735bcc999ac21e85201d550d2c` |
| [shadcn/navigation-menu](https://21st.dev/@shadcn/components/navigation-menu) | CLI 808 | `01d57a5b03267842d6cdf8808cc986503995211b586a137dabdb005895c45473` |
| [bysages/typography](https://21st.dev/@bysages/components/typography) | CLI 37262 | `43c80af0680475f8413ef628ff8b647997f361192b2824eaba0c02a059573266` |
| [mahmoudilyan/card](https://21st.dev/@mahmoudilyan/components/card) | CLI 45624 | `c8e36b535769b64fa0ca52442dfc6499e33440ffe5721afaa65cb20700e8f2c8` |
| [youcefbnm/animated-toggle-layout-container](https://21st.dev/@youcefbnm/components/animated-toggle-layout-container) | Demo | `b2a206eae9aa7d3a00f09a9027507c5416633dc6639ac2ba907cebb2ca2e41e8` |
| [shadcn/skeleton](https://21st.dev/@shadcn/components/skeleton) | CLI 1588 | `a72a9d8fc1c1999b5411a33391c5e70048863c5865629077280e943ca85689a8` |
| [shadcn/separator](https://21st.dev/@shadcn/components/separator) | CLI 1556 | `995c54f1c5c688f712a675fe35d55bcada2b31dba561dcc71553a1ad601e59ec` |
| [mahmoudilyan/badge](https://21st.dev/@mahmoudilyan/components/badge) | CLI 45647 | `71416b23721d2f937ad67f1e1c3b8648698587bc552f54915167f3e66dd1f9df` |
| [shadcn/alert](https://21st.dev/@shadcn/components/alert) | CLI 1170 | `ede986132cdb731756f750416735da310be0e561ec2efe519b19e36c4af5ff16` |
| [shadcn/dialog](https://21st.dev/@shadcn/components/dialog) | CLI 1248 | `e10c24853786e0246af828e454300193e6cc17888dc5c6f5f239ccda272964da` |
| [originui/use-image-upload](https://21st.dev/@originui/components/use-image-upload) | Demo | `4dfa7482aa993b6bf8fe2e984d506fa6ec2f7f48e3880750a29678e374416c5b` |
| [shadcn/sidebar](https://21st.dev/@shadcn/components/sidebar) | Demo | `8dce4ab958d809b3809462e2872efb7df0d4724cc154b97e44e6824c67628594` |
| [oldkong88/lucide-icon-drawer/icon-drawer-with-lucide-and-anime-js](https://21st.dev/@oldkong88/components/lucide-icon-drawer/icon-drawer-with-lucide-and-anime-js) | Demo | `fe68cf8bbd78f92f7b8796e824efa63cd01684e2a0e4b3c9c5fd6d6985974d27` |
| [shadcn/dropdown-menu](https://21st.dev/@shadcn/components/dropdown-menu) | Demo | `4d9f6fae1ab1867786392de532102abb81406f587405a0f591fa416d7b5f5a5d` |
| [originui/pagination/with-ghost-buttons](https://21st.dev/@originui/components/pagination/with-ghost-buttons) | Demo | `8f5dd39ec8a4df76769fb80e8c9c75d179ef333000d1795a6d60a4cc6af3c690` |
| [originui/command](https://21st.dev/@originui/components/command) | Demo | `ae72cead1560b9638d09b5a2e2ebc7b83a8d787d2589cb2600ab286907b00871` |
| [shadcn/breadcrumb](https://21st.dev/@shadcn/components/breadcrumb) | Demo | `78f8e3cc72507b8ff59ac98c69f49d1804ae0bcfd11b7a370a093b7121c2c03c` |
| [shadcn/card](https://21st.dev/@shadcn/components/card) | Demo | `67aaae9f3a06bca26d26aaa8c48e6b1b3b602b6a9ed3c234add05df381072089` |
| [originui/use-image-upload](https://21st.dev/@originui/components/use-image-upload) | Demo | `4dfa7482aa993b6bf8fe2e984d506fa6ec2f7f48e3880750a29678e374416c5b` |
| [originui/select-native/select-with-icon-native](https://21st.dev/@originui/components/select-native/select-with-icon-native) | Demo | `c44dd9346a19f223a689e148284f0bc2524efd5d60a386dc0afd4319ff4990f6` |
| [originui/tabs/rounded-with-icons](https://21st.dev/@originui/components/tabs/rounded-with-icons) | Demo | `8f31d2bf7ffca8b1d34485b775178fb06b1c7e1522ef2ba76276928e44981f9c` |
| [originui/radio-group/with-grid](https://21st.dev/@originui/components/radio-group/with-grid) | Demo | `99459dd8a350efbfce11ce54ea26524a0105e90be43fe722f67b3d26d860f30b` |
| [originui/table/example-of-a-more-complex-table-made-with-tan-stack-table](https://21st.dev/@originui/components/table/example-of-a-more-complex-table-made-with-tan-stack-table) | Demo | `0fbf0af53f6742f177957940518b9bd2145feee0f214a69ea144b074a742cb18` |
| [shadcn/dialog](https://21st.dev/@shadcn/components/dialog) | Demo | `f4aaa948f83069f2409595c9a75747845d5d20952b5affbb133053f969e8890e` |
| [originui/button/button-with-icon](https://21st.dev/@originui/components/button/button-with-icon) | Demo | `5379f0284ffcc74b25fc3e45d30b8aa74235c78e2606530de5aca3df40edf28a` |
| [originui/button](https://21st.dev/@originui/components/button) | Demo | `68c1123fbb5d99adbf7e365e6071a3e413cf0647ac507b0eae6d0f220f8b671b` |
| [shadcn/button](https://21st.dev/@shadcn/components/button) | Demo | `44eff08a61dbea2b20da14c1e4ed7054bb8c4dbf036200283113f30b2274c1c0` |
| [shadcn/alert](https://21st.dev/@shadcn/components/alert) | Demo | `dbe2aa8f31e98a019a705d272ac2f733d5b35201a08f58e38355016539d4d821` |

## MIT notice for component sources

The following authors retain copyright in their respective work.

```
Copyright (c) 2026 DHxWhy
Copyright (c) 2026 Mahmoud Ilyan
Copyright (c) 2025 Origin UI
Copyright (c) 2025 SEONG HUN
Copyright (c) 2026 Wensity Labs
Copyright (c) 2025 YoucefBnm Bnm
Copyright (c) 2026 azabroflovski
Copyright (c) 2026 bysages
Copyright (c) 2026 coss
Copyright (c) 2024, 2025 shadcn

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

## Lucide and Feather notices

```
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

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
