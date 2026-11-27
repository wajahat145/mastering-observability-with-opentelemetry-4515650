# Module 08_01: Metrics in Grafana

The gateway already produces metrics (module 05_02). This module sends them to a dashboard.

    gateway -> collector (:4317) -> Prometheus exporter (:8889) <- Prometheus (:9090) <- Grafana (:3000)

## Needs

Docker Desktop, plus the collector, Jaeger, MongoDB and the services from earlier modules.

## Try it

1. `pip install -r python-service-gateway/requirements.txt`
2. Start Jaeger (`startJaeger.md`), then restart the collector with `collector-config.yml`.
3. `docker compose -f grafana/docker-compose.yml up -d`
4. Start the services and send votes through http://localhost:3001?choice=tabs
5. Check http://localhost:9090/targets shows `otel-collector` as UP.
6. Open http://localhost:3000, then Dashboards, then **Python Gateway**.
7. In Explore, pick **Jaeger** to view traces from module 07_01.

## Exercise

- Add a panel with the query `max_over_time(gateway_api_duration[5m])`.
- Compare `tabs` and `spaces`. Why is one slower? Find the answer in a trace.

## Stop

`docker compose -f grafana/docker-compose.yml down`
