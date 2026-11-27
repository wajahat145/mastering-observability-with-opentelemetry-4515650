# Module 07_01: Span attributes, events and errors

Auto-instrumentation shows that a request happened. This module adds what it was about.

| Concept   | Node (service-blue)             | Python (service-green)      |
| --------- | ------------------------------- | --------------------------- |
| Attribute | `vote.choice`                   | `vote.choice`               |
| Event     | `votes.counted`                 |                             |
| Child span | `fibonacci` (from module 02_08) | `count-votes`              |
| Errors    | `recordException` + `setStatus` | recorded by the custom span |

## Try it

1. Start Jaeger (`startJaeger.md`), the collector, MongoDB and the services.
2. Send votes through the gateway on port 3001.
3. In Jaeger (http://localhost:16686), search by tag `vote.choice=tabs`.
4. Open a trace and check the span attributes and events.
5. Stop MongoDB, send another vote, and find the failed span.
