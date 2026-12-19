"""Aggregate the downloaded Kaggle CSV archive into the bundled snapshot."""
import collections
import csv
import io
import json
import pathlib
import sys
import zipfile

totals = collections.Counter()
with zipfile.ZipFile(sys.argv[1]) as archive:
    files = [name for name in archive.namelist() if name.lower().endswith(".csv")]
    if len(files) != 1:
        raise ValueError("Expected exactly one sales CSV")
    for row in csv.DictReader(io.TextIOWrapper(archive.open(files[0]), encoding="utf-8-sig")):
        month = row["Order Date"][:7]
        if month[:4] in {"2022", "2023", "2024"}:
            totals[month] += int(row["Sales"])
expected = {f"{year}-{month:02}" for year in range(2022, 2025) for month in range(1, 13)}
if set(totals) != expected:
    raise ValueError("Expected sales in every month of 2022 to 2024")
output = {str(year): [totals[f"{year}-{month:02}"] for month in range(1, 13)] for year in range(2022, 2025)}
path = pathlib.Path(__file__).resolve().parents[1] / "lib" / "data.json"
path.write_text(json.dumps(output, indent=2) + "\n")
print("Aggregated 36 months into", path)
