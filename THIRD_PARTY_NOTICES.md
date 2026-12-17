# Third-party sources and licenses

This record covers resources loaded by the ThreadCraft pages and media files in `image/` and `3d model */`. The
code loads no other browser-side library directly. The old `node_modules/` directory is not referenced by the
PHP pages.

## Runtime libraries and font

| Resource | Version/source | License | Notice |
|---|---|---|---|
| Google `<model-viewer>` | [`@google/model-viewer` 4.4.0](https://github.com/google/model-viewer) from [unpkg
(https://unpkg.com/@google/model-viewer@4.4.0/) | Apache-2.0 ([license](https://github.com/google/model-viewer
blob/v4.4.0/LICENSE)) | Copyright and license terms are in the upstream license. |
| Lit, a model-viewer dependency | `lit` (model-viewer 4.4.0 declares `^3.2.1`) from [lit.dev](https://lit.
dev/) | BSD-3-Clause ([license](https://github.com/lit/lit/blob/main/LICENSE)) | Included through the
model-viewer distribution. |
| Gain-map decoder, a model-viewer dependency | `@monogrid/gainmap-js` (model-viewer 4.4.0 declares `^3.1.0`)
from [MONOGRID](https://github.com/MONOGRID/gainmap-js) | MIT ([license](https://github.com/MONOGRID/gainmap-js/
blob/main/LICENSE)) | Included through the model-viewer distribution. |

| Three.js, model-viewer peer dependency | `three` (model-viewer 4.4.0 declares `^0.183.0`) from [three.js]
(https://github.com/mrdoob/three.js) | MIT ([license](https://github.com/mrdoob/three.js/blob/dev/LICENSE)) |
Used by the model-viewer distribution as its 3D runtime. |
| Plus Jakarta Sans | [Google Fonts](https://fonts.google.com/specimen/Plus+Jakarta+Sans), served by `fonts.
googleapis.com`; upstream [font files](https://github.com/google/fonts/tree/main/ofl/plusjakartasans) | SIL Open
Font License 1.1 ([license](https://github.com/google/fonts/blob/main/ofl/plusjakartasans/OFL.txt)) | Copyright
2020 The Plus Jakarta Sans Project Authors. |

The model-viewer CDN URL is version-pinned. Browser-native HTML, CSS, JavaScript, Canvas, and PHP/PDO are
platform features, not separately included libraries.

## Image and 3D media inventory

The asset plan in `mdFiles/DesignPortfolio.md` is the only source record found for several icons. It labels
those entries “Planned” and does not include item URLs, downloaded license terms, or proof of the selected
license. The name/creator entries below are retained as attribution leads, not as confirmation of permission.

| Project file(s) | Source/creator recorded in the repository | License / attribution status |
|---|---|---|
| `image/ThreadCraft (Logo).svg` | ThreadCraft team (described as an original team asset) | No separate license
statement is recorded. Confirm ownership/permission before external redistribution. |
| `image/arrow.png` | `egorpolyakov` (asset-plan entry AST-01; provider not recorded) | License and asset URL
unknown. |
| `image/rotate.png` | No source record found | License and source unknown. |
| `image/edit.png` | Pixel perfect / Flaticon (AST-02) | Item URL and selected license unknown; verify whether
the downloaded license requires attribution. |
| `image/eye.png` | Gregor Cresnar (AST-03; provider not recorded) | License and asset URL unknown. |
| `image/hidden.png` | Sonnycandra (AST-04; provider not recorded) | License and asset URL unknown. |
| `image/download.png` | Pixel perfect / Flaticon (AST-08) | Item URL and selected license unknown; verify
whether the downloaded license requires attribution. |
| `image/save.png` | inkubators / Flaticon (AST-09) | Item URL and selected license unknown; verify whether the
downloaded license requires attribution. |
| `image/user.png` | Magnific / Flaticon (AST-07) | Item URL and selected license unknown; verify whether the
downloaded license requires attribution. |
| `image/graphic/Futuristic Sneakers.png` | Rena (AST-06; provider not recorded) | License and asset URL
unknown. |
| `image/graphic/graphic_design_1.png`, `graphic_design_2.png`, `graphic_design_3.png` | No source record
found | License and source unknown. |
| `image/leftimage.png` | No source record found (hero/auth banner) | License and source unknown. |

| `image/product/2D_product_plain_white_hoodie.png`, `2D_product_plain_white_tshirt.png` | No source record
found (product images) | License and source unknown. |
| `image/hoodie/hoodie_east.png`, `hoodie_north-east.png`, `hoodie_north-west.png`, `hoodie_north.png`,
`hoodie_south-east.png`, `hoodie_south-west.png`, `hoodie_south.png`, `hoodie_west.png` | No source record found
(2D hoodie views) | License and source unknown. |

| `image/t-shirt/t-shirt_east.png`, `t-shirt_north-east.png`, `t-shirt_north-west.png`, `t-shirt_north.png`,
`t-shirt_south-east.png`, `t-shirt_south-west.png`, `t-shirt_south.png`, `t-shirt_west.png` | No source record
found (2D T-shirt views) | License and source unknown. |
| `3d model hoodie/base_basic_pbr.glb`, `base_basic_shaded.glb`; `3d model t-shirt/base_basic_pbr.glb`,
`base_basic_shaded.glb` | GLB metadata identifies the Blender glTF exporter only; model creator/source is not
recorded | License and source unknown. |

### Attribution follow-up required

The portfolio names the following possible creators: egorpolyakov, Pixel perfect, Gregor Cresnar, Sonnycandra,
Rena, Magnific, and inkubators. These creator names are recorded here as attribution leads. The original item
pages and license selections were not present in the repository, so the exact attribution format and permission
for those files cannot be verified. Obtain and record the original item URL and license (including any required
creator/link credit), or replace the asset with one whose provenance and license are documented, before public
distribution.

Source/license status for the hero banner, garment/product images, graphic designs, rotation icon, 3D models,
and team logo also needs confirmation where indicated above. No license has been inferred from a filename or the
Blender exporter metadata.
