from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import argparse
import hashlib
import json
import os
import tempfile

REPO = Path(__file__).resolve().parents[1]
ROOT_FILES = ('.gitignore', '_manifest.json', 'icon.png', 'plugin.py', 'requirements.txt', 'LICENSE', 'README.md', 'THIRD_PARTY_NOTICES.md')
EXCLUDED = {'.git', 'node_modules', 'dist', '.vite', '__pycache__', '.venv', 'config.toml', 'patch-state.json'}
SOURCE_ROOT_FILES = {'package.json', 'package-lock.json', 'bun.lock', 'bun.lockb', 'pnpm-lock.yaml',
                     'index.html', 'vite.config.ts', 'vitest.config.ts', 'eslint.config.js',
                     'electron.vite.config.ts', 'components.json', 'README.md', 'LICENSE',
                     'component-preview.html', 'component-workbench.html', 'vite.workbench.config.ts',
                     'app-version.ts', 'tailwind.config.js', 'bunfig.toml', 'pnpm-workspace.yaml',
                     'source-manifest.json'}
SOURCE_DIRECTORIES = {'src', 'public', 'scripts', 'electron'}
REQUIRED_SOURCE_FILES = {'package.json', 'bun.lock', 'index.html', 'vite.config.ts',
                         'app-version.ts', 'tsconfig.json', 'tsconfig.app.json',
                         'tsconfig.node.json', 'src/main.tsx'}


def source_file_allowed(relative):
    if relative.parts[:2] == ('public', 'previews'):
        return False
    if any(part in EXCLUDED or part.startswith('.') for part in relative.parts):
        return False
    if relative.suffix.lower() in {'.pem', '.key', '.pfx', '.p12', '.env'}:
        return False
    if len(relative.parts) == 1:
        return relative.name in SOURCE_ROOT_FILES or (relative.name.startswith('tsconfig') and relative.suffix == '.json')
    return relative.parts[0] in SOURCE_DIRECTORIES


def source_inputs(frontend_source):
    # Skip dependency and build trees without walking their contents.
    for directory, subdirs, names in os.walk(frontend_source):
        parent = Path(directory)
        subdirs[:] = [d for d in subdirs if d not in EXCLUDED and not d.startswith('.')
                      and (parent != frontend_source or d in SOURCE_DIRECTORIES)]
        for name in sorted(names):
            path = parent / name
            relative = path.relative_to(frontend_source)
            if source_file_allowed(relative) and relative.as_posix() != 'source-manifest.json':
                if path.is_symlink() or not path.resolve().is_relative_to(frontend_source.resolve()):
                    raise ValueError('Frontend source path escapes its root')
                yield relative.as_posix(), path


def check_release(frontend_source, manifest):
    target = json.loads((REPO / 'maizhishi_patch/target.json').read_text('utf-8'))
    plugin = json.loads((REPO / '_manifest.json').read_text('utf-8'))
    package = json.loads((frontend_source / 'package.json').read_text('utf-8'))
    source = (frontend_source / 'source-manifest.json').read_bytes()
    for key, version in [('host_application', target['host']), ('sdk', target['sdk'])]:
        if plugin.get(key) != {'min_version': version, 'max_version': version}:
            raise ValueError('Inconsistent release target: ' + key)
    if plugin.get('version') != target['version']:
        raise ValueError('Inconsistent plugin version')
    if (REPO / 'requirements.txt').read_text('utf-8').strip() != 'maibot-plugin-sdk==' + target['sdk']:
        raise ValueError('Inconsistent SDK requirement')
    dep = {'type': 'python_package', 'name': 'maibot-dashboard', 'version_spec': '==' + target['dashboard']}
    if plugin.get('dependencies') != [dep] or any(version != target['dashboard'] for version in
            (package.get('version'), manifest.get('dashboard_version'), json.loads(source).get('dashboard_version'))):
        raise ValueError('Inconsistent Dashboard versions')
    if manifest.get('source_sha256') != hashlib.sha256(source).hexdigest():
        raise ValueError('Payload does not correspond to the frontend source manifest')
    baseline = manifest.get('baseline', {})
    encoded = json.dumps(baseline, sort_keys=True, separators=(',', ':')).encode()
    if 'index.html' not in baseline or hashlib.sha256(encoded).hexdigest() != target['baseline_sha256']:
        raise ValueError('Unexpected official Dashboard baseline')
    files = manifest.get('files', {})
    payload = REPO / 'payload'
    actual = {p.relative_to(payload).as_posix() for p in payload.rglob('*') if p.is_file()}
    if 'index.html' not in files or actual != set(files) | {'patch-manifest.json'}:
        raise ValueError('Payload inventory mismatch')
    for name in files:
        if name not in ('index.html', 'maimai.ico') and not name.startswith(('assets/', 'themes/', 'fonts/')):
            raise ValueError('Unexpected frontend asset: ' + name)


def refresh_payload(wheel: Path):
    """Freeze one verified wheel and a previously built production dist. Keep the old payload."""
    target = json.loads((REPO / 'maizhishi_patch/target.json').read_text('utf-8'))
    prefix = 'maibot_dashboard/dist/'
    with ZipFile(wheel) as archive:
        baseline = {p.filename[len(prefix):]: hashlib.sha256(archive.read(p)).hexdigest()
                    for p in archive.infolist() if p.filename.startswith(prefix) and not p.is_dir()}
    encoded = json.dumps(baseline, sort_keys=True, separators=(',', ':')).encode()
    if 'index.html' not in baseline or hashlib.sha256(encoded).hexdigest() != target['baseline_sha256']:
        raise ValueError('Expected the clean official Dashboard wheel for this release')
    frontend = REPO / 'frontend-source'
    dist = frontend / 'dist'
    inputs = dict(source_inputs(frontend))
    if not REQUIRED_SOURCE_FILES.issubset(inputs) or not (dist / 'index.html').is_file():
        raise ValueError('Build frontend-source first')
    if json.loads(inputs['package.json'].read_text('utf-8'))['version'] != target['dashboard']:
        raise ValueError('Unexpected Dashboard source version')
    def dump(info):
        return (json.dumps(info, sort_keys=True, ensure_ascii=False, indent=2) + '\n').encode()
    source_bytes = dump({'dashboard_version': target['dashboard'],
                         'files': {k: hashlib.sha256(p.read_bytes()).hexdigest() for k, p in inputs.items()}})
    cache = REPO / '.test-tmp'
    cache.mkdir(exist_ok=True)
    current = REPO / 'payload'
    source = frontend / 'source-manifest.json'
    for item in (cache, frontend, dist, current, source):
        if item.is_symlink() or item.resolve() != item or not item.resolve().is_relative_to(REPO.resolve()):
            raise ValueError('Refusing redirected release directory')
    stage = Path(tempfile.mkdtemp(prefix='release-', dir=cache))
    fresh = stage / 'payload'
    files = {}
    for path in sorted(dist.rglob('*')):
        if not path.is_file():
            continue
        name = path.relative_to(dist).as_posix()
        if path.resolve() != path or (name not in ('index.html', 'maimai.ico')
                                      and not name.startswith(('assets/', 'themes/', 'fonts/'))):
            raise ValueError('Unexpected build artifact: ' + name)
        data = path.read_bytes()
        files[name] = hashlib.sha256(data).hexdigest()
        (fresh / name).parent.mkdir(parents=True, exist_ok=True)
        (fresh / name).write_bytes(data)
    (fresh / 'patch-manifest.json').write_bytes(dump({
        'dashboard_version': target['dashboard'], 'source_sha256': hashlib.sha256(source_bytes).hexdigest(),
        'baseline': baseline, 'files': files,
    }))
    (stage / 'source.json').write_bytes(source_bytes)
    if source.exists():
        (stage / 'previous-source.json').write_bytes(source.read_bytes())
    if current.exists():
        current.rename(stage / 'previous')
    try:
        fresh.rename(current)
        os.replace(stage / 'source.json', source)
    except Exception:
        if current.exists():
            current.rename(stage / 'incomplete')
        if (stage / 'previous').exists():
            (stage / 'previous').rename(current)
        raise
    return {'source': len(inputs), 'baseline': len(baseline), 'payload': len(files)}


def build_archive(output: Path, frontend_source: Path | None = None) -> dict:
    """Use an allowlist so instance settings/backups never enter the distributable."""
    frontend_source = frontend_source if frontend_source is not None else REPO / 'frontend-source'
    missing = sorted(name for name in REQUIRED_SOURCE_FILES if not (frontend_source / name).is_file())
    if missing:
        raise ValueError('Missing frontend build inputs: ' + ', '.join(missing))
    files = {name: REPO / name for name in ROOT_FILES}
    for name in ('CHANGELOG.md', '.gitattributes'):
        if (REPO / name).is_file():
            files[name] = REPO / name
    for directory in ('maizhishi_patch', 'tools', 'tests', 'docs'):
        for path in sorted((REPO / directory).rglob('*')):
            relative = path.relative_to(REPO)
            suffixes = {'.md', '.json', '.txt'} if directory == 'docs' else {'.py'}
            if directory == 'docs' and relative.parts[1] == 'superpowers':
                continue
            if path.suffix.lower() not in suffixes:
                continue
            if path.is_file() and not any(part in EXCLUDED for part in relative.parts):
                if path.is_symlink() or not path.resolve().is_relative_to((REPO / directory).resolve()):
                    raise ValueError('Source path escapes its root')
                files[relative.as_posix()] = path
    files['maizhishi_patch/target.json'] = REPO / 'maizhishi_patch/target.json'
    for name, path in source_inputs(frontend_source):
        files['frontend-source/' + name] = path
    files['frontend-source/source-manifest.json'] = frontend_source / 'source-manifest.json'
    source_manifest = frontend_source / 'source-manifest.json'
    expected_source = json.loads(source_manifest.read_text('utf-8'))['files']
    actual_source = {name.removeprefix('frontend-source/'): path for name, path in files.items()
                     if name.startswith('frontend-source/') and name != 'frontend-source/source-manifest.json'}
    if not isinstance(expected_source, dict) or not expected_source:
        raise ValueError('Frontend source inventory must contain files')
    if set(actual_source) != set(expected_source):
        raise ValueError('Frontend source inventory mismatch; missing: ' +
                         ', '.join(sorted(set(expected_source) - set(actual_source))) + '; unexpected: ' +
                         ', '.join(sorted(set(actual_source) - set(expected_source))))
    for name, path in actual_source.items():
        if hashlib.sha256(path.read_bytes()).hexdigest() != expected_source[name]:
            raise ValueError('Frontend source checksum mismatch: ' + name)
    manifest = json.loads((REPO / 'payload/patch-manifest.json').read_text('utf-8'))
    check_release(frontend_source, manifest)
    files['payload/patch-manifest.json'] = REPO / 'payload/patch-manifest.json'
    for name, expected in manifest['files'].items():
        path = REPO / 'payload' / name
        if path.is_symlink() or not path.resolve().is_relative_to((REPO / 'payload').resolve()):
            raise ValueError('Payload path escapes its root')
        if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
            raise ValueError('Payload checksum mismatch: ' + name)
        files['payload/' + name] = path
    output = output.resolve()
    if output.is_relative_to(REPO / 'payload') or output.is_relative_to(frontend_source.resolve()):
        raise ValueError('Output must be outside input trees')
    if any(output == path.resolve() for path in files.values()):
        raise ValueError('Output would overwrite an input file')
    contents = {}
    for name, path in files.items():
        if path.is_symlink() or not path.resolve().is_relative_to(REPO.resolve() if not name.startswith('frontend-source/') else frontend_source.resolve()):
            raise ValueError('Input path escapes its root: ' + name)
        contents[name] = path.read_bytes()
    if len(contents) > 10000 or sum(map(len, contents.values())) > 300 * 1024 * 1024:
        raise ValueError('Extracted archive exceeds WebUI limits')
    if len({name.casefold() for name in contents}) != len(contents):
        raise ValueError('Duplicate archive path')
    output.parent.mkdir(parents=True, exist_ok=True)
    descriptor, name = tempfile.mkstemp(prefix='.' + output.name + '-', suffix='.tmp', dir=output.parent)
    os.close(descriptor)
    staged = Path(name)
    try:
        with ZipFile(staged, 'w', compression=ZIP_DEFLATED, compresslevel=6) as archive:
            for name, data in sorted(contents.items()):
                info = ZipInfo(name, date_time=(2026, 11, 10, 0, 0, 0))
                info.compress_type = ZIP_DEFLATED
                info.external_attr = 0o100644 << 16
                archive.writestr(info, data)
        if staged.stat().st_size > 100 * 1024 * 1024:
            raise ValueError('Archive exceeds WebUI upload limit')
        os.replace(staged, output)
    finally:
        staged.unlink(missing_ok=True)
    return {'file': str(output), 'files': len(files), 'bytes': output.stat().st_size,
            'sha256': hashlib.sha256(output.read_bytes()).hexdigest()}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Build plugin ZIP with the embedded matching frontend source')
    parser.add_argument('--frontend-source', type=Path, help='Optional source override; default: project/frontend-source')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--refresh-from-wheel', type=Path, help='Regenerate payload from dist with the verified original wheel')
    args = parser.parse_args()
    if args.refresh_from_wheel:
        if args.frontend_source:
            parser.error('Cannot refresh from an alternate source directory')
        print(json.dumps(refresh_payload(args.refresh_from_wheel)))
    print(json.dumps(build_archive(args.output, args.frontend_source), indent=2))
