# [2.0.0](https://github.com/gi4nks/ant/compare/v1.2.1...v2.0.0) (2026-02-08)


### Features

* simplify to single-user focus and enhance security defaults ([b65341c](https://github.com/gi4nks/ant/commit/b65341cbdb867c48d795626628931c7e800ba90d))


### BREAKING CHANGES

* Removed multi-user support (provider API), rate-limiting, and built-in UI components. Environment validation is now internal (removed zod dependency). Plaintext passwords are now strictly forbidden in production.

## [2.0.2] - 2026-12-26

- Release v2.0.2

## [2.0.1] - 2026-12-26

- Release v2.0.1

## [1.2.1](https://github.com/gi4nks/ant/compare/v1.2.0...v1.2.1) (2026-01-31)


### Bug Fixes

* lazy initialize configuration to avoid crashes on import during build ([2e4501d](https://github.com/gi4nks/ant/commit/2e4501db73d744e9201feffc79b7e4b2c76c0849))

# [1.2.0](https://github.com/gi4nks/ant/compare/v1.1.3...v1.2.0) (2026-01-31)


### Features

* add multi-user support via Credentials Provider ([22497b4](https://github.com/gi4nks/ant/commit/22497b49a3ed04b2689d93c8cc57ab99751c6c4a))

## [1.1.3](https://github.com/gi4nks/ant/compare/v1.1.2...v1.1.3) (2026-01-31)


### Bug Fixes

* relax production password hash enforcement to warning and update docs ([1e9fadd](https://github.com/gi4nks/ant/commit/1e9fadd56734cb4fbc6e44112df87b9ce60d1f03))

## [1.1.2](https://github.com/gi4nks/ant/compare/v1.1.1...v1.1.2) (2026-01-31)


### Bug Fixes

* replace node:crypto with custom timingSafeEqual for edge compatibility ([5c4da0b](https://github.com/gi4nks/ant/commit/5c4da0be38a45cc3f39862d080a6aa59998ef164))

## [1.1.1](https://github.com/gi4nks/ant/compare/v1.1.0...v1.1.1) (2026-01-31)


### Bug Fixes

* added verify credentials ([64c4084](https://github.com/gi4nks/ant/commit/64c4084745dedde589f3b96e71c11f1f7190d321))

# [1.1.0](https://github.com/gi4nks/ant/compare/v1.0.0...v1.1.0) (2026-01-31)


### Features

* add debug logging and document LoginForm in README ([c1da1a0](https://github.com/gi4nks/ant/commit/c1da1a0b991ff6a02485d50eb0d5799b2878c085))

# 1.0.0 (2026-01-31)


### Features

* add login handlers, rate limiting and UI components ([1b9afa8](https://github.com/gi4nks/ant/commit/1b9afa89f3cbf4bd5c50b90380392b28b415658e))
