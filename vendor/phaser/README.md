# Phaser 4.3.0: the family's own copy

The game world (`public/world.html`) is drawn by Phaser, a free library for
2D games in the browser. This folder keeps the whole official package of the
version the site uses, so the family holds its own copy whatever happens to
the project later.

- **What it is:** `phaser-4.3.0.tgz`, the package of Phaser 4.3.0 ("Giedi")
  exactly as its authors published it: the full source (`src/`), the built
  files (`dist/`), the type definitions (`types/`) and the license.
- **Where it came from:** the npm registry,
  `https://registry.npmjs.org/phaser/-/phaser-4.3.0.tgz`, downloaded on
  2026-12-15. The project's home is `https://github.com/phaserjs/phaser`.
- **Checked:** 21,219,943 bytes.
  SHA-512, as the registry publishes it:
  `3/VFxWdV8JAS2CFrvYkvnzVb893g4fKEhFaSpcYCJZ58vxDFYrdVi8/q8dVrI0+bvYON4emLxDf2s0uirufBgQ==`
  SHA-256: `96e20860d1b39f64c2a9f06565d54a47b77c80ec5bb23647836ef2dcd4cd7b5d`
- **What the site uses of it:** `public/js/vendor/phaser.min.js` is
  `dist/phaser.min.js` from this package, byte for byte, with the license
  beside it as `PHASER-LICENSE.md`. Nothing in it was changed.
- **To open it:** `tar -xzf phaser-4.3.0.tgz` gives a folder `package/`.

## The license

Phaser 4.3.0 is under the MIT license (Copyright (c) 2026 Richard Davey,
Phaser Studio Inc.; the full text is `LICENSE.md` inside the package). It
gives anyone who has a copy the right to use it, copy it, change it and
publish it, also for money, with one condition: the copyright line and the
license text stay with every copy.

The license has no end date and no clause that lets the authors take it
back. If a later version of Phaser were ever published under other terms,
or the project were closed, that would apply to the later versions; this
copy of 4.3.0 stays under the terms it was published with. (This is how
the MIT license is generally understood; it is not legal advice.)

This folder is not part of the published site: only `public/` is deployed.
