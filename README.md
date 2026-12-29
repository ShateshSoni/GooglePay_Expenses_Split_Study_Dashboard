# Settlement Observatory

Open `dist/index.html` in a browser. The research snapshot and semantic search run locally without credentials or a server. Netlify can serve the included `dist` folder directly.

The snapshot combines the three Google Pay India CSVs in this directory. Run `python scripts/build.py` (Python, NumPy and scikit-learn) to regenerate the data and language index. The reviewed mappings in the build script refer to source record IDs from this snapshot. Review those mappings if the inputs change.

The discovery lab fits TF-IDF and truncated SVD to the collection for similarity search. Research themes come from reviewed evidence mappings. An optional 20-record exercise lets an independent reviewer label scope, compare the result with the snapshot and export agreement data. Browser storage keeps these labels on the reviewer's device.

The input files do not contain expense creation times or participant-level payment logs. The dashboard uses record counts and attributed accounts to investigate explanations for delay. An actual seven-day settlement rate requires a cohort of eligible expenses and final-share settlement timestamps.
