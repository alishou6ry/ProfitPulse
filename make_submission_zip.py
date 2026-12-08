"""Creates a submission ZIP and always excludes the private currencyapi key."""
import zipfile
from pathlib import Path
root=Path(__file__).resolve().parent
dest=root.parent/(root.name+"_SUBMISSION_NO_KEY.zip")
banned={"CURRENCYAPI_KEY.txt",".env","__pycache__","node_modules",".git",".DS_Store"}
with zipfile.ZipFile(dest,"w",zipfile.ZIP_DEFLATED) as z:
    for p in root.rglob('*'):
        if p.is_file() and not any(part in banned for part in p.relative_to(root).parts):
            z.write(p,arcname=str(Path(root.name)/p.relative_to(root)))
print("Created:",dest)
print("Remember: this submission ZIP has NO API key. A demonstration will require a private API key in the running server environment.")
