#!/usr/bin/env python3
"""Playwright smoke test: screenshots at each replication step."""

import subprocess
import time
import os
import sys


def main():
	# Ensure output directory exists
	os.makedirs('output_smoke', exist_ok=True)

	srv = subprocess.Popen(
		['python3', '-m', 'http.server', '8780'],
		cwd='output',
		stdout=subprocess.DEVNULL,
		stderr=subprocess.DEVNULL,
	)
	time.sleep(0.5)
	try:
		from playwright.sync_api import sync_playwright
		with sync_playwright() as p:
			browser = p.chromium.launch()
			page = browser.new_page(viewport={'width': 1024, 'height': 768})
			errors = []
			page.on('pageerror', lambda e: errors.append(str(e)))
			page.goto('http://localhost:8780/dna_model.html', wait_until='networkidle')

			# Screenshot initial state
			page.screenshot(path='output_smoke/step_00_initial.png', full_page=True)
			print("step 00: initial state")

			# Step through all 11 replication steps
			for i in range(11):
				btn = page.locator('#kb-drop-btn')
				if btn.count() == 0:
					print(f"step {i+1:02d}: complete (no more actions)")
					break

				# Get current action info
				info = page.evaluate(
					'() => {'
					'  var a = window.currentExpectedAction();'
					'  return a ? {enzymeId: a.enzymeId, targetId: a.targetId} : null;'
					'}'
				)
				enzyme_name = info['enzymeId'] if info else 'unknown'
				target_name = info['targetId'] if info else 'unknown'

				btn.click()
				# Wait for animation to finish
				page.wait_for_timeout(2500)

				# Screenshot after each step
				step_num = i + 1
				fname = f"output_smoke/step_{step_num:02d}_{enzyme_name}.png"
				page.screenshot(path=fname, full_page=True)

				score = page.locator('#score-display').inner_text()
				print(f"step {step_num:02d}: {enzyme_name} -> {target_name} | {score}")

			# Final screenshot
			page.screenshot(path='output_smoke/step_final.png', full_page=True)

			# Summary
			mode = page.locator('#mode-name').inner_text()
			score = page.locator('#score-display').inner_text()
			print(f"\nFinal mode: {mode}")
			print(f"Final score: {score}")

			if errors:
				print(f"\nJS ERRORS ({len(errors)}):")
				for e in errors:
					print(f"  {e}")
				sys.exit(1)
			else:
				print("\nNo JS errors")

			browser.close()
	finally:
		srv.terminate()


if __name__ == '__main__':
	main()
