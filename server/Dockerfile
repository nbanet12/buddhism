# syntax=docker/dockerfile:1

FROM gradle:8.10-jdk21 AS builder
WORKDIR /app

COPY build.gradle.kts settings.gradle.kts ./
COPY src ./src

RUN gradle bootJar --no-daemon

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=builder /app/build/libs/*.jar /app/app.jar

EXPOSE 3001
ENTRYPOINT ["java","-jar","/app/app.jar"]

