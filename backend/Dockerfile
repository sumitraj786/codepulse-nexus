# syntax=docker/dockerfile:1.4
# Multi-stage build — builds all modules, then packages only the target service.

FROM maven:3.9-eclipse-temurin-21 AS builder

WORKDIR /build

COPY pom.xml .
COPY common/pom.xml common/
COPY auth-service/pom.xml auth-service/
COPY core-service/pom.xml core-service/
COPY notification-service/pom.xml notification-service/
COPY reporting-service/pom.xml reporting-service/
COPY ai-gateway/pom.xml ai-gateway/

RUN --mount=type=cache,target=/root/.m2 mvn dependency:go-offline -B -q

COPY common common/
COPY auth-service auth-service/
COPY core-service core-service/
COPY notification-service notification-service/
COPY reporting-service reporting-service/
COPY ai-gateway ai-gateway/

RUN --mount=type=cache,target=/root/.m2 mvn clean package -B -q -DskipTests

FROM eclipse-temurin:21-jre-alpine AS runtime

RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

ARG MODULE=auth-service
ENV MODULE_JAR=/app/service.jar

COPY --from=builder /build/${MODULE}/target/*.jar ${MODULE_JAR}

EXPOSE 8080

HEALTHCHECK --interval=15s --timeout=5s --start-period=40s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:${SERVER_PORT:-8080}/actuator/health || exit 1

ENTRYPOINT ["sh", "-c", "exec java -jar ${MODULE_JAR}"]
