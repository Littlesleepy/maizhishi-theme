from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
import hashlib
import json
import shutil
import unittest
import zipfile


BUILD_INPUTS = {
    'package.json': '{"version":"1.10.11","name":"source-fixture","scripts":{"build":"tsc -b && vite build"}}',
    'bun.lock': '{}',
    'index.html': '<div id="root"></div>',
    'app-version.ts': 'export const dashboardVersionDefine = {}',
    'vite.config.ts': 'import { dashboardVersionDefine } from "./app-version"',
    'tsconfig.json': '{}',
    'tsconfig.app.json': '{}',
    'tsconfig.node.json': '{}',
    'src/main.tsx': 'console.log("fixture")',
}


def write_build_inputs(source):
    for name, content in BUILD_INPUTS.items():
        target = source / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, 'utf-8')
    manifest = {name: hashlib.sha256((source / name).read_bytes()).hexdigest() for name in BUILD_INPUTS}
    (source / 'source-manifest.json').write_text(json.dumps({'dashboard_version': '1.10.11', 'files': manifest}), 'utf-8')


def make_project(root):
    """A real small project copy, with no environment or external source dependency."""
    repo = Path(__file__).resolve().parents[1]
    for name in ('.gitignore', '_manifest.json', 'icon.png', 'plugin.py', 'requirements.txt', 'LICENSE', 'README.md', 'THIRD_PARTY_NOTICES.md'):
        shutil.copyfile(repo / name, root / name)
    (root / 'tools').mkdir()
    shutil.copyfile(repo / 'tools/build_package.py', root / 'tools/build_package.py')
    write_build_inputs(root / 'frontend-source')
    (root / 'maizhishi_patch').mkdir()
    baseline = {'index.html': hashlib.sha256(b'official').hexdigest()}
    pin = hashlib.sha256(json.dumps(baseline, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
    (root / 'maizhishi_patch/target.json').write_text(json.dumps({
        'version': '0.3.0', 'host': '1.4.11', 'sdk': '2.24.0', 'dashboard': '1.10.11', 'baseline_sha256': pin,
    }), 'utf-8')
    (root / 'payload').mkdir()
    (root / 'payload/index.html').write_bytes(b'<html>fixture</html>')
    (root / 'payload/patch-manifest.json').write_text(json.dumps({
        'dashboard_version': '1.10.11', 'baseline': baseline,
        'source_sha256': hashlib.sha256((root / 'frontend-source/source-manifest.json').read_bytes()).hexdigest(),
        'files': {'index.html': '3ec85d118c49f07362673b7837c60410d3f39e6fa73414a7c6fcd58094f87eb4'}
    }), 'utf-8')


class PackageTests(unittest.TestCase):
    def test_archive_contains_payload_and_source_without_private_state(self):
        from tools.build_package import build_archive
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            make_project(root)
            source = root / 'frontend-source'
            shutil.copyfile(repo / 'maizhishi_patch/__main__.py', root / 'maizhishi_patch/__main__.py')
            (source / '.env.local').write_text('TEST_TOKEN=must-not-ship', 'utf-8')
            (source / 'private.pem').write_text('must-not-ship', 'utf-8')
            first = root / 'first.zip'
            second = root / 'second.zip'
            (source / 'dist-component-workbench').mkdir()
            (source / 'dist-component-workbench/private.json').write_text('{}')
            with patch('tools.build_package.REPO', root):
                build_archive(first, source)
                build_archive(second, source)
            self.assertEqual(first.read_bytes(), second.read_bytes())
            with zipfile.ZipFile(first) as archive:
                names = archive.namelist()
                manifest = json.loads(archive.read('_manifest.json'))
                self.assertEqual(manifest['host_application'], {'min_version': '1.4.11', 'max_version': '1.4.11'})
                self.assertEqual(manifest['sdk'], {'min_version': '2.24.0', 'max_version': '2.24.0'})
                self.assertIn({'type': 'python_package', 'name': 'maibot-dashboard', 'version_spec': '==1.10.11'}, manifest['dependencies'])
                self.assertIn('frontend-source/bun.lock', names)
                self.assertIn('maizhishi_patch/target.json', names)
                self.assertNotIn('frontend-source/dist-component-workbench/private.json', names)
                self.assertIn('frontend-source/package.json', names)
                self.assertNotIn('frontend-source/.env.local', names)
                self.assertNotIn('frontend-source/private.pem', names)
                self.assertIn('maizhishi_patch/__main__.py', names)
                self.assertFalse(any(part in name.split('/') for name in names
                                     for part in ('.venv', 'node_modules', '__pycache__', 'config.toml', 'patch-state.json')))
                payload = json.loads(archive.read('payload/patch-manifest.json'))
                for name, expected in payload['files'].items():
                    self.assertEqual(hashlib.sha256(archive.read('payload/' + name)).hexdigest(), expected)

    def test_default_archive_can_be_repacked_without_external_checkout(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            project = root / 'project'
            project.mkdir()
            make_project(project)
            first = root / 'first.zip'
            with patch.object(build_package, 'REPO', project):
                build_package.build_archive(first)
            unpacked = root / 'unpacked'
            with zipfile.ZipFile(first) as archive:
                self.assertEqual(archive.read('frontend-source/app-version.ts'), b'export const dashboardVersionDefine = {}')
                self.assertEqual(archive.read('frontend-source/src/main.tsx'), b'console.log("fixture")')
                archive.extractall(unpacked)
            second = root / 'second.zip'
            with patch.object(build_package, 'REPO', unpacked):
                build_package.build_archive(second)
            self.assertEqual(first.read_bytes(), second.read_bytes())

    def test_missing_build_input_does_not_create_archive(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            make_project(root)
            source = root / 'frontend-source'
            (source / 'app-version.ts').unlink()
            output = root / 'invalid.zip'
            with patch.object(build_package, 'REPO', root):
                with self.assertRaisesRegex(ValueError, 'app-version.ts'):
                    build_package.build_archive(output, source)
            self.assertFalse(output.exists())

    def test_missing_transitive_source_does_not_create_archive(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            make_project(root)
            source = root / 'frontend-source'
            (source / 'src/router.tsx').write_text('export const router = {}', 'utf-8')
            files = {name: hashlib.sha256((source / name).read_bytes()).hexdigest()
                     for name in (*BUILD_INPUTS, 'src/router.tsx')}
            (source / 'source-manifest.json').write_text(json.dumps({'files': files}), 'utf-8')
            (source / 'src/router.tsx').unlink()
            output = root / 'invalid.zip'
            with patch.object(build_package, 'REPO', root):
                with self.assertRaisesRegex(ValueError, 'src/router.tsx'):
                    build_package.build_archive(output, source)
            self.assertFalse(output.exists())

    def test_missing_plugin_license_preserves_existing_output(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            make_project(root)
            (root / 'LICENSE').unlink()
            output = root / 'previous.zip'
            output.write_bytes(b'previous-release')
            with patch.object(build_package, 'REPO', root):
                with self.assertRaises(FileNotFoundError):
                    build_package.build_archive(output, root / 'frontend-source')
            self.assertEqual(output.read_bytes(), b'previous-release')

    def test_output_cannot_overwrite_project_source(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            make_project(root)
            output = root / 'plugin.py'
            original = output.read_bytes()
            with patch.object(build_package, 'REPO', root):
                with self.assertRaisesRegex(ValueError, 'overwrite'):
                    build_package.build_archive(output, root / 'frontend-source')
            self.assertEqual(output.read_bytes(), original)

    def test_release_refuses_mismatched_bindings_or_unlisted_payload(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        for name, mutation in [
            ('requirements.txt', lambda p: p.write_text('maibot-plugin-sdk==2.22.1')),
            ('_manifest.json', lambda p: p.write_text(p.read_text('utf8').replace('1.4.11','1.4.3'), 'utf8')),
            ('maizhishi_patch/target.json', lambda p: p.write_text(p.read_text().replace('2.24.0','2.22.1'))),
            ('payload/patch-manifest.json', lambda p: p.write_text(p.read_text().replace('1.10.11','1.10.3'))),
            ('payload/unlisted.js', lambda p: p.write_bytes(b'unverified')),
            ('payload/patch-manifest.json', lambda p: p.write_text(p.read_text().replace('baseline','notBaseline'))),
            ('frontend-source/source-manifest.json', lambda p: p.write_bytes(p.read_bytes() + b' ')),
        ]:
            with self.subTest(name=name), TemporaryDirectory(dir=repo / '.test-tmp') as directory:
                root = Path(directory)
                make_project(root)
                mutation(root / name)
                with patch.object(build_package, 'REPO', root), self.assertRaises(ValueError):
                    build_package.build_archive(root / 'invalid.zip')
                self.assertFalse((root / 'invalid.zip').exists())

    def test_refresh_uses_clean_wheel_and_keeps_previous_payload_on_bad_input(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            make_project(root)
            dist = root / 'frontend-source/dist'
            dist.mkdir()
            (dist / 'index.html').write_bytes(b'new entry')
            wheel = root / 'official.whl'
            with zipfile.ZipFile(wheel, 'w') as z:
                z.writestr('maibot_dashboard/dist/index.html', b'official')
            with patch.object(build_package, 'REPO', root):
                build_package.refresh_payload(wheel)
                self.assertEqual((root / 'payload/index.html').read_bytes(), b'new entry')
                build_package.build_archive(root / 'fresh.zip')
                (dist / 'index.html').write_bytes(b'not verified')
                with zipfile.ZipFile(wheel, 'w') as z:
                    z.writestr('maibot_dashboard/dist/index.html', b'wrong')
                with self.assertRaises(ValueError):
                    build_package.refresh_payload(wheel)
                self.assertEqual((root / 'payload/index.html').read_bytes(), b'new entry')

    def test_corrupt_payload_does_not_create_archive(self):
        from tools import build_package
        repo = Path(__file__).resolve().parents[1]
        with TemporaryDirectory(dir=repo / '.test-tmp') as directory:
            root = Path(directory)
            make_project(root)
            (root / 'payload/index.html').write_bytes(b'tampered')
            output = root / 'invalid.zip'
            with patch.object(build_package, 'REPO', root):
                with self.assertRaisesRegex(ValueError, 'index.html'):
                    build_package.build_archive(output, root / 'frontend-source')
            self.assertFalse(output.exists())
