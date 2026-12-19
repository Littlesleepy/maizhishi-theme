"""Exercise the Maizhishi controls on an authenticated, isolated WebUI instance."""

import argparse
import json
import os
from pathlib import Path
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def local_origin(value):
    url = urlsplit(value)
    if url.scheme != 'http' or url.hostname not in ('127.0.0.1', 'localhost', '::1') or url.path not in ('', '/'):
        raise argparse.ArgumentTypeError('Use a loopback HTTP origin for the isolated test instance')
    if url.username or url.password or url.query or url.fragment:
        raise argparse.ArgumentTypeError('The origin cannot contain credentials, query parameters, or fragments')
    return value.rstrip('/')


def verify(page, origin, output):
    results = []
    page.goto(origin + '/')
    page.evaluate('''() => {
      localStorage.setItem('maibot-theme-dashboard-style', 'orchis');
      localStorage.setItem('log-viewer-active-tab', 'terminal');
    }''')
    for layout in ('classic', 'observation'):
        for mode in ('light', 'dark'):
            page.evaluate('''([layout, mode]) => {
              localStorage.setItem('maibot-layout-version', layout);
              localStorage.setItem('maibot-theme-mode', mode);
            }''', [layout, mode])
            page.goto(origin + '/')
            expect(page.locator(f'html.{mode}[data-maizhishi="true"]')).to_have_count(1)
            card_selector = '[data-home-card-id="builtin:quick-actions"]' if layout == 'classic' else '[data-orchis-card="keys"]'
            card = page.locator(card_selector)
            expect(card.locator('img[data-orchis-game-icon]').first).to_be_visible()
            button = card.get_by_role('button', name=re.compile('自定义'))
            button.click()
            dialog = page.get_by_role('dialog', name='自定义快捷入口')
            expect(dialog).to_be_visible()
            assert 'utx_base_dialog_frame.png' in dialog.evaluate('e => getComputedStyle(e).borderImageSource')
            page.screenshot(path=output / f'{layout}-{mode}-shortcuts.png', animations='disabled')
            page.keyboard.press('Escape')
            expect(dialog).not_to_be_visible()
            if layout == 'classic':
                button.focus()
                page.keyboard.press('Enter')
                expect(dialog).to_be_visible()
                page.keyboard.press('Escape')
                expect(dialog).not_to_be_visible()
                cache = page.locator('[data-home-card-id="builtin:prompt-cache"]')
                period = cache.get_by_role('button', name='7天', exact=True)
                period.click()
                expect(period).to_have_attribute('aria-pressed', 'true')
                storage = page.locator('[data-home-card-id="builtin:storage"]')
                storage.get_by_role('link', name=re.compile('管理')).click()
                expect(page).to_have_url(re.compile(r'/data-transfer'))
            page.goto(origin + '/config/model')
            page.get_by_role('button', name='编辑', exact=True).first.click()
            drawer = page.locator('[data-dashboard-dialog-side="right"]')
            expect(drawer).to_be_visible()
            expect(drawer).to_have_css('border-top-width', '2px')
            page.keyboard.press('Escape')
            expect(drawer).not_to_be_visible()
            page.goto(origin + '/logs')
            terminal = page.locator('[data-log-terminal]')
            expected_bg = 'rgb(244, 248, 245)' if mode == 'light' else 'rgb(15, 34, 48)'
            expect(terminal.locator(':scope > div').first).to_have_css('background-color', expected_bg)
            page.screenshot(path=output / f'{layout}-{mode}-terminal.png', animations='disabled')
            results.append({'layout': layout, 'mode': mode, 'shortcuts': 'passed', 'drawer': 'passed', 'terminal': expected_bg})

    page.set_viewport_size({'width': 320, 'height': 844})
    evolution = page.locator('.orchis-evolution-toggle:visible')
    expect(evolution).to_have_count(1)
    evolution.click()
    expect(page.locator('html.light')).to_have_count(1)
    expect(terminal.locator(':scope > div').first).to_have_css('background-color', 'rgb(244, 248, 245)')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(origin + '/')
    expect(evolution).to_have_count(1)
    page.locator('[data-home-card-id="builtin:quick-actions"]').get_by_role('button', name=re.compile('自定义')).click()
    dialog = page.get_by_role('dialog', name='自定义快捷入口')
    expect(dialog).to_be_visible()
    assert dialog.evaluate('e => e.getBoundingClientRect().width <= innerWidth')
    page.keyboard.press('Escape')
    results.append({'width': 320, 'evolution': 'passed', 'mobile_dialog': 'passed'})

    page.set_viewport_size({'width': 1440, 'height': 1080})
    page.goto(origin + '/settings?tab=general')
    page.get_by_role('combobox', name=re.compile('语言')).click()
    expect(page.get_by_role('option', name='日本語')).to_be_visible()
    expect(page.get_by_role('option', name='한국어')).to_be_visible()
    page.keyboard.press('Escape')
    page.goto(origin + '/settings?tab=security')
    expect(page.get_by_role('button', name=re.compile('登出|退出登录'))).to_be_visible()
    results.append({'settings_language_options': 'passed', 'settings_logout_entry': 'passed'})
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', type=local_origin, required=True)
    parser.add_argument('--auth-url', type=local_origin)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    token = os.environ.get('MAIZHISHI_TEST_TOKEN')
    if not token:
        parser.error('Set MAIZHISHI_TEST_TOKEN for the isolated fixture')
    args.output.mkdir(parents=True, exist_ok=True)
    auth = args.auth_url or args.url
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel='chrome', headless=True)
        context = browser.new_context(locale='zh-CN', viewport={'width': 1440, 'height': 1080})
        context.route('**/*', lambda route: route.continue_() if route.request.url.startswith(args.url + '/') else route.abort())
        response = context.request.post(auth + '/api/webui/auth/verify', headers={'Origin': auth, 'X-MaiBot-Host': '1'}, data={'token': token})
        assert response.ok and response.json()['valid'], 'Isolated fixture authentication failed'
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        results = verify(page, args.url, args.output)
        assert not errors, errors
        (args.output / 'report.json').write_text(json.dumps(results, indent=2) + '\n', 'utf-8')
        print(json.dumps(results))
        context.unroute_all(behavior='ignoreErrors')
        browser.close()


if __name__ == '__main__':
    main()
