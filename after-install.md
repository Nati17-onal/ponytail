# Dejen for Hermes installed

Enable it if you did not install with `--enable`:

```bash
hermes plugins enable dejen
```

Restart Hermes or the gateway after enabling.

In shared gateways, restrict `/dejen` to trusted users with Hermes slash-command access controls; runtime mode is process-local.

Commands:

- `/dejen [lite|full|ultra|off]`
- `/dejen-review [target]`
- `/dejen-audit [target]`
- `/dejen-debt`
- `/dejen-gain`
- `/dejen-task-to-pr [task]`
- `/dejen-help`

Bundled skills are available as `dejen:dejen`, `dejen:dejen-review`, `dejen:dejen-audit`, `dejen:dejen-debt`, `dejen:dejen-gain`, `dejen:dejen-help`, and `dejen:dejen-task-to-pr`.
