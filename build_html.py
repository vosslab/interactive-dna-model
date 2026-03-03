#!/usr/bin/env python3
"""Build single-file HTML from modular source files in src/."""

# Standard Library
import os
import argparse


#============================================
def parse_args() -> argparse.Namespace:
	"""Parse command-line arguments."""
	parser = argparse.ArgumentParser(
		description="Assemble interactive DNA model from src/ into a single HTML file"
	)
	parser.add_argument(
		'-o', '--output', dest='output_file',
		default=None,
		help="Output HTML file path (default: output/dna_model.html)"
	)
	args = parser.parse_args()
	return args


#============================================
def get_repo_root() -> str:
	"""Find the repository root using git."""
	import subprocess
	result = subprocess.run(
		["git", "rev-parse", "--show-toplevel"],
		capture_output=True, text=True, check=True
	)
	repo_root = result.stdout.strip()
	return repo_root


#============================================
def read_file(path: str) -> str:
	"""Read a file and return its contents."""
	with open(path, "r") as f:
		content = f.read()
	return content


#============================================
def build_html(repo_root: str, output_path: str) -> str:
	"""Assemble HTML from source files.

	Args:
		repo_root: Path to repository root.
		output_path: Path to write the output HTML file.

	Returns:
		The assembled HTML string.
	"""
	src_dir = os.path.join(repo_root, "src")

	# Read all source parts
	head = read_file(os.path.join(src_dir, "html_head.html"))
	css = read_file(os.path.join(src_dir, "css_main.css"))
	body = read_file(os.path.join(src_dir, "html_body.html"))

	# JavaScript files in dependency order
	js_files = [
		"js_dna_render.js",
		"js_enzymes.js",
		"js_animation.js",
		"js_replication.js",
		"js_repair.js",
		"js_drag_drop.js",
		"js_ui.js",
	]
	js_parts = []
	for js_file in js_files:
		js_path = os.path.join(src_dir, js_file)
		js_content = read_file(js_path)
		js_parts.append(f"// === {js_file} ===\n{js_content}")
	js_combined = "\n\n".join(js_parts)

	# Assemble the full HTML
	html = head
	html += "<style>\n"
	html += css
	html += "\n</style>\n"
	html += body
	html += "\n<script>\n"
	html += js_combined
	html += "\n</script>\n"
	html += "</body>\n</html>\n"

	# Ensure output directory exists
	output_dir = os.path.dirname(output_path)
	if output_dir:
		os.makedirs(output_dir, exist_ok=True)

	# Write the output file
	with open(output_path, "w") as f:
		f.write(html)

	return html


#============================================
def main() -> None:
	"""Main entry point."""
	args = parse_args()
	repo_root = get_repo_root()

	if args.output_file is not None:
		output_path = args.output_file
	else:
		output_path = os.path.join(repo_root, "output", "dna_model.html")

	build_html(repo_root, output_path)
	# Report the output file size
	size = os.path.getsize(output_path)
	print(f"Built {output_path} ({size} bytes)")


#============================================
if __name__ == '__main__':
	main()
