# syntax=docker/dockerfile:1
#
# 빌드 컨텍스트는 레포 루트(.) 를 사용합니다.
# (Render 기본이 루트인 경우가 많고, docker compose 도 동일하게 맞춤)
#
# build.gradle.kts 의 java toolchain(17)과 맞춤.

FROM gradle:8.10-jdk17 AS builder
WORKDIR /app

COPY server/build.gradle.kts server/settings.gradle.kts ./
COPY server/src ./src

RUN gradle bootJar --no-daemon

FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=builder /app/build/libs/*.jar /app/app.jar

EXPOSE 3001
ENTRYPOINT ["java","-jar","/app/app.jar"]
