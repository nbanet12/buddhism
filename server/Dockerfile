# syntax=docker/dockerfile:1

# build.gradle.kts 의 java toolchain(17)과 맞춤. jdk21 이미지에서는 17 툴체인이 없어 compileJava 단계에서 실패함.
FROM gradle:8.10-jdk17 AS builder
WORKDIR /app

COPY build.gradle.kts settings.gradle.kts ./
COPY src ./src

RUN gradle bootJar --no-daemon

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=builder /app/build/libs/*.jar /app/app.jar

EXPOSE 3001
ENTRYPOINT ["java","-jar","/app/app.jar"]

