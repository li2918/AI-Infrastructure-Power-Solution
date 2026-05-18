#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
永昌电力 · 战略报告网站构建脚本
用法: python build.py  (在 web 目录下执行)
"""
import os
import sys
from datetime import date
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT_DIR = SCRIPT_DIR.parent

TEMPLATE_PATH = SCRIPT_DIR / 'template.html'

REPORTS = [
    {'out': 'strategy.html',  'md': '战略报告.md',        'title': '战略报告',         'active': 'strategy'},
    {'out': 'export.html',    'md': '外贸打法手册.md',     'title': '外贸打法手册',     'active': 'export'},
    {'out': 'specs.html',     'md': '海外规格手册.md',     'title': '海外规格手册',     'active': 'specs'},
    {'out': 'overseas.html',  'md': '出海深度报告.md',     'title': '出海深度报告',     'active': 'overseas'},
    {'out': 'products.html',  'md': 'Hero产品规格书.md',   'title': 'Hero 产品规格书',  'active': 'products'},
    {'out': 'financial.html', 'md': '财务模型.md',         'title': '5 年财务模型',     'active': 'financial'},
    {'out': 'bp.html',        'md': 'Investor_BP_EN.md',   'title': 'Investor BP (EN)', 'active': 'bp'},
]

ACTIVE_KEYS = ['strategy', 'export', 'specs', 'overseas', 'products', 'financial', 'bp']

def main():
    if not TEMPLATE_PATH.exists():
        print(f'[Error] template.html not found at {TEMPLATE_PATH}', file=sys.stderr)
        sys.exit(1)

    template = TEMPLATE_PATH.read_text(encoding='utf-8')
    build_date = date.today().strftime('%Y-%m-%d')

    for r in REPORTS:
        md_path = ROOT_DIR / r['md']
        if not md_path.exists():
            print(f'[Skip] {r["md"]} not found')
            continue

        md = md_path.read_text(encoding='utf-8')

        # 防御性: 处理 </script> 转义（不让 MD 内容意外终止 script 标签）
        if '</script>' in md:
            print(f'[Warn] {r["md"]} contains </script>, escaping')
            md = md.replace('</script>', '<\\/script>')

        html = template

        # active 标记
        for key in ACTIVE_KEYS:
            token = '{{ACTIVE_' + key + '}}'
            val = 'active' if key == r['active'] else ''
            html = html.replace(token, val)

        html = html.replace('{{REPORT_TITLE}}', r['title'])
        html = html.replace('{{BUILD_DATE}}', build_date)
        # 最后做 MD 替换（避免 MD 内容里的占位符串干扰）
        html = html.replace('{{MARKDOWN_CONTENT}}', md)

        out_path = SCRIPT_DIR / r['out']
        out_path.write_text(html, encoding='utf-8')

        size_kb = round(out_path.stat().st_size / 1024, 1)
        print(f'[OK] {r["out"]} ({size_kb} KB)')

    print('\n[Done] Build complete. Open web/index.html in your browser.')

if __name__ == '__main__':
    main()
