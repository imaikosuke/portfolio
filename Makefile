.DEFAULT_GOAL := help
.PHONY: help install dev build preview check format-check format secret-check

help:
	@echo "Targets: install, dev, build, preview, check, format-check, format, secret-check"

install:
	pnpm install

dev:
	pnpm dev

build:
	pnpm build

preview:
	pnpm preview

check:
	pnpm check
	pnpm format
	pnpm secretlint

format-check:
	pnpm format

format:
	pnpm format:fix

secret-check:
	pnpm secretlint
