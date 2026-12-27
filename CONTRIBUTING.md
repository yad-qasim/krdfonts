# Contributing to krdfont

Thank you for helping improve Kurdish typography infrastructure.

## Ways to contribute

- Report incorrect font metadata, rendering problems, or broken downloads
- Improve Kurdish, accessibility, or RTL documentation
- Add tests for CLI and registry edge cases
- Improve website performance, accessibility, and design
- Curate or document font collections
- Suggest developer-experience improvements

## Before opening a pull request

1. Keep changes focused and explain why they are needed.
2. Follow the existing zero-dependency CLI constraint.
3. Do not commit secrets, credentials, generated font mirrors, or build output.
4. Run the relevant validation:

```bash
cd cli
npm test

cd ../website
npm run lint
npm test
npm run build
npm run smoke
```

5. If font files or registry behavior change, ensure inventory validation still passes for all collections and fonts.

## Security reports

Please do not open public issues for security vulnerabilities. Follow the process in [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the repository's [MIT License](LICENSE).
