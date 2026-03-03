#!/usr/bin/env python3
"""Playwright drag-and-drop smoke test for the DNA model."""

import subprocess
import time
import sys


def main():
	srv = subprocess.Popen(
		['python3', '-m', 'http.server', '8773'],
		cwd='output',
		stdout=subprocess.DEVNULL,
		stderr=subprocess.DEVNULL,
	)
	time.sleep(0.5)
	try:
		from playwright.sync_api import sync_playwright
		with sync_playwright() as p:
			browser = p.chromium.launch()
			page = browser.new_page()
			errors = []
			page.on('pageerror', lambda e: errors.append(str(e)))
			page.goto('http://localhost:8773/dna_model.html', wait_until='networkidle')

			# JS to find the expected enzyme card and drop zone positions
			js_get_info = (
				'() => {'
				'  var zone = document.querySelector(".drop-zone");'
				'  if (!zone) return null;'
				'  var zr = zone.getBoundingClientRect();'
				'  var action = window.currentExpectedAction();'
				'  var sel = "[data-enzyme-id=\\"" + action.enzymeId + "\\"]";'
				'  var card = document.querySelector(sel);'
				'  var cr = card.getBoundingClientRect();'
				'  return {'
				'    enzymeId: action.enzymeId,'
				'    cardX: cr.x + cr.width/2, cardY: cr.y + cr.height/2,'
				'    zoneX: zr.x + zr.width/2, zoneY: zr.y + zr.height/2,'
				'    zoneId: zone.id'
				'  };'
				'}'
			)

			# Drag-and-drop the first 3 steps
			for i in range(3):
				info = page.evaluate(js_get_info)
				if not info:
					print(f"No action at step {i}")
					break
				page.mouse.move(info['cardX'], info['cardY'])
				page.mouse.down()
				page.mouse.move(info['zoneX'], info['zoneY'], steps=5)
				page.mouse.up()
				page.wait_for_timeout(2500)
				score = page.locator('#score-display').inner_text()
				print(f"Drag step {i}: {info['enzymeId']} -> {info['zoneId']} | {score}")

			if errors:
				print(f"JS ERRORS: {errors}")
				sys.exit(1)
			else:
				print("No JS errors")
			browser.close()
	finally:
		srv.terminate()


if __name__ == '__main__':
	main()
