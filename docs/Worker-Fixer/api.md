# Fixer Worker API

The Fixer is currently a Go **library and prototype**, not a deployed Temporal worker. It exposes no REST API and registers no Temporal activity: `cmd/fixer` only prints startup messages.

## What exists

A remediation function takes a repository and a vulnerability and can clone it, apply a patch, validate it, commit and push, then open a pull request or merge request (GitHub and GitLab providers exist). It returns a result such as `pr_opened` or `failed_validation`, with the branch, the pull request URL and logs.

Only two specific SQL string-replacement patterns are supported. The scanner used for validation is an injected interface; no implementation is bundled.

## Not implemented

There is no propose/status/discard API, no proposal IDs or `pending`/`ready` states, no tenant field and no `allow_patch_apply` or `allow_pr_create` flags. Temporal wiring, a concrete scanner, repository credentials and orchestration still have to be built.

## Safety

Prefer pull-request remediation over direct mutation, keep secrets out of patches and logs, and validate changes before presenting them. The implementation clones into temporary directories, so do not assume secrets never touch disk.
