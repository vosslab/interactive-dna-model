#!/usr/bin/env python3
"""Smoke tests for build_html.py."""

# Standard Library
import os
import subprocess
import tempfile

# local repo modules
import git_file_utils

REPO_ROOT = git_file_utils.get_repo_root()


#============================================
def run_build(output_path: str) -> subprocess.CompletedProcess:
	"""Run build_html.py with the given output path."""
	cmd = f"source source_me.sh && python3 build_html.py -o {output_path}"
	result = subprocess.run(
		["bash", "-lc", cmd],
		cwd=REPO_ROOT,
		capture_output=True, text=True,
	)
	return result


#============================================
def test_build_runs():
	"""Build script exits successfully."""
	with tempfile.TemporaryDirectory() as tmp_dir:
		output_path = os.path.join(tmp_dir, "test_output.html")
		result = run_build(output_path)
		assert result.returncode == 0, f"Build failed: {result.stderr}"
		assert os.path.exists(output_path), "Output file not created"


#============================================
def test_output_is_valid_html():
	"""Output file contains expected HTML structure."""
	with tempfile.TemporaryDirectory() as tmp_dir:
		output_path = os.path.join(tmp_dir, "test_output.html")
		result = run_build(output_path)
		assert result.returncode == 0, f"Build failed: {result.stderr}"

		with open(output_path, "r") as f:
			html = f.read()

		# Check for key HTML elements
		assert "<!DOCTYPE html>" in html
		assert "<style>" in html
		assert "</style>" in html
		assert "<script>" in html
		assert "</script>" in html
		assert "dna-svg" in html
		assert "enzyme-palette" in html
		assert "</html>" in html


#============================================
def test_output_contains_js_modules():
	"""Output file contains all JavaScript modules."""
	with tempfile.TemporaryDirectory() as tmp_dir:
		output_path = os.path.join(tmp_dir, "test_output.html")
		result = run_build(output_path)
		assert result.returncode == 0, f"Build failed: {result.stderr}"

		with open(output_path, "r") as f:
			html = f.read()

		# Check that each JS module marker is present
		expected_modules = [
			"js_dna_render.js",
			"js_enzymes.js",
			"js_animation.js",
			"js_replication.js",
			"js_repair.js",
			"js_drag_drop.js",
			"js_ui.js",
		]
		for module in expected_modules:
			assert module in html, f"Missing JS module: {module}"


#============================================
def test_output_size_reasonable():
	"""Output file is within a reasonable size range."""
	with tempfile.TemporaryDirectory() as tmp_dir:
		output_path = os.path.join(tmp_dir, "test_output.html")
		result = run_build(output_path)
		assert result.returncode == 0, f"Build failed: {result.stderr}"

		size = os.path.getsize(output_path)
		# Should be at least 5KB and less than 500KB
		assert size > 5000, f"Output too small: {size} bytes"
		assert size < 500000, f"Output too large: {size} bytes"
