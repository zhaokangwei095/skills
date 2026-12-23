"""Sync full Skill copies from their standalone repositories into this showcase."""
import io
import json
import pathlib
import shutil
import subprocess
import tarfile
import tempfile
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
OWNER = 'zhaokangwei095'
SKILLS = {
    'douyin-journal': 'main',
    'dark-kitchen-notes': 'main',
    'explore-uncanny': 'main',
    'star-emotion-carousel': 'main',
    'interactive-teaching-game': 'main',
    'yuwen-beike-bajiantao': 'main',
    'huikuan-zhushou': 'master',
    'shangjia-wenan-zhushou': 'master',
    'phanthy-openclaw-setup': 'main',
}


def api(path, binary=False):
    data = subprocess.check_output(['gh', 'api', path], timeout=180)
    return data if binary else json.loads(data)


def sync(name, branch):
    if name not in SKILLS:
        raise ValueError(f'Unknown skill: {name}')
    ref = api(f'repos/{OWNER}/{name}/commits/{branch}')['sha']
    raw = api(f'repos/{OWNER}/{name}/tarball/{ref}', binary=True)
    skills_dir = ROOT / 'skills'
    downloads_dir = ROOT / 'downloads'
    for directory in (skills_dir, downloads_dir):
        directory.mkdir(exist_ok=True)
        if directory.resolve() != directory:
            raise ValueError(f'Refusing symlinked output directory: {directory}')
    dest = skills_dir / name
    archive = downloads_dir / f'{name}.zip'
    if dest.resolve() != dest or archive.resolve() != archive:
        raise ValueError(f'Refusing symlinked output for {name}')
    with tempfile.TemporaryDirectory(dir=ROOT) as workspace:
        stage = pathlib.Path(workspace) / name
        stage.mkdir()
        with tarfile.open(fileobj=io.BytesIO(raw)) as arc:
            members = arc.getmembers()
            prefixes = set()
            for member in members:
                path = pathlib.PurePosixPath(member.name)
                if path.is_absolute() or not path.parts or '..' in path.parts:
                    raise ValueError(f'Unexpected archive path: {member.name}')
                prefixes.add(path.parts[0])
                if len(prefixes) > 1 or not (member.isdir() or member.isfile()):
                    raise ValueError(f'Unexpected archive entry: {member.name}')
                if member.isfile():
                    if len(path.parts) < 2:
                        raise ValueError(f'Missing archive root: {member.name}')
                    out = stage.joinpath(*path.parts[1:])
                    out.parent.mkdir(parents=True, exist_ok=True)
                    with out.open('xb') as output, arc.extractfile(member) as source:
                        shutil.copyfileobj(source, output)
                    out.chmod(0o755 if member.mode & 0o111 else 0o644)
        if not (stage / 'SKILL.md').is_file():
            raise ValueError(f'Missing SKILL.md for {name}')
        files = sorted(p for p in stage.rglob('*') if p.is_file())
        bundle = pathlib.Path(workspace) / archive.name
        with zipfile.ZipFile(bundle, 'w', zipfile.ZIP_DEFLATED) as zf:
            for file in files:
                zf.write(file, file.relative_to(stage))
        if dest.exists():
            if dest.resolve() != ROOT / 'skills' / name or name not in SKILLS:
                raise ValueError(f'Unexpected replacement target: {dest}')
            shutil.rmtree(dest)
        stage.rename(dest)
        bundle.replace(archive)
    print(f'{name}\t{ref[:8]}\t{len(files)} files\t{archive.stat().st_size} bytes', flush=True)
    return ref


if __name__ == '__main__':
    for skill_name, skill_branch in SKILLS.items():
        sync(skill_name, skill_branch)
