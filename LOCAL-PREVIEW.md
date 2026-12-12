# SLQ local preview

Run `node preview-server.cjs` and open http://127.0.0.1:4176/ to preview a local copy.
The local preview loads videos from the existing public GitHub repository. The
deployed site uses the existing relative `videos/` directory. This sparse
checkout intentionally does not contain the video files; do not deploy it as a
complete replacement without preserving the existing `videos/` directory.

## Catalog

`data/catalog.json` is the word-centered catalog used by the site. `themes`
defines theme IDs (the existing `file` values), labels and enabled status.
Each item in `words` contains a `word`, an array of theme IDs in `themes`, and
an array of video filenames in `videos`. A word can belong to several themes
and have several videos. Theme counts and dictionary filters are derived from
these entries. To update the new site, edit the catalog and preserve valid JSON.

`build-catalog.cjs` generated the initial catalog from the original category
files. It matches words by trimmed, Unicode-normalized, case-insensitive label,
collects all their theme memberships and deduplicates identical video filenames.
It does not infer themes. Review the merged entries before release, since the
same label can have different meanings. The original theme files remain intact.
Running the converter again overwrites `data/catalog.json`, including any manual
changes made there afterwards.

The source category list references `métiers.json`, which is missing. The
disabled `fruits.json` and `légumes.json` contain invalid JSON and only a
placeholder. None were included in the catalog. `métiers_UE4.json` is present
and remains available as a separate theme.

The original lists reference these filenames, which were not found in the
repository when audited:

- `temp_png_Tour.mp4`
- `temp_png_Tuile.mp4`
- `temp_png_Verre.mp4`
- `Myosotis (?) (1)_brs_20260618.mp4`
- `Myosotis (?) (2)_brs_20260618.mp4`
- `Ver_brs_20260528.mp4`
- `Zèbre_brs_20260528.mp4`
- `réserver_brs_20260112 (1).mp4`

The entries have been kept so the missing links can be corrected later. The
site displays an error when a video cannot be loaded.

## Release

Test changes with representative videos, phones, browsers and students before
deploying. Confirm the live hosting configuration, preserve the video files,
and take a backup before publishing future changes.