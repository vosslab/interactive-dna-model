#!/usr/bin/env python3
"""Build single-file HTML from codex_workspace/src parts."""

import os


def read_file(path):
    with open(path, 'r') as handle:
        return handle.read()


def main():
    root = os.path.dirname(os.path.abspath(__file__))
    src = os.path.join(root, 'src')
    output_path = os.path.join(root, 'output', 'dna_model.html')

    head = read_file(os.path.join(src, 'html_head.html'))
    css = read_file(os.path.join(src, 'css_main.css'))
    body = read_file(os.path.join(src, 'html_body.html'))

    js_files = [
        'js_dna_render.js',
        'js_enzymes.js',
        'js_animation.js',
        'js_replication.js',
        'js_repair.js',
        'js_drag_drop.js',
        'js_ui.js',
    ]

    js_parts = []
    for js_file in js_files:
        js_parts.append('// === {} ===\n{}'.format(js_file, read_file(os.path.join(src, js_file))))

    html = head
    html += '<style>\n' + css + '\n</style>\n'
    html += body
    html += '\n<script>\n' + '\n\n'.join(js_parts) + '\n</script>\n</body>\n</html>\n'

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, 'w') as handle:
        handle.write(html)

    print('Built {} ({} bytes)'.format(output_path, os.path.getsize(output_path)))


if __name__ == '__main__':
    main()
