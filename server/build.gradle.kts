import org.springframework.boot.gradle.tasks.run.BootRun

plugins {
    id("org.springframework.boot") version "3.4.5"
    id("io.spring.dependency-management") version "1.1.7"
    java
}

group = "com.interactive"
version = "0.1.0"

java {
    toolchain {
        // 로컬(Cursor) 환경에서 JDK 21이 없으면 빌드가 막히므로 17로 맞춘다.
        // (Spring Boot 3.x 최소 요구사항: Java 17)
        languageVersion = JavaLanguageVersion.of(17)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-webflux")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-security")
    implementation("org.springframework.boot:spring-boot-starter-oauth2-resource-server")
    implementation("org.flywaydb:flyway-core")
    runtimeOnly("org.flywaydb:flyway-database-postgresql")

    runtimeOnly("org.postgresql:postgresql")
    runtimeOnly("com.h2database:h2")

    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("org.springframework.security:spring-security-test")
}

tasks.withType<Test> {
    useJUnitPlatform()
}

/**
 * Spring Boot는 저장소 루트의 `.env`를 읽지 않는다.
 * 로컬에서 `gradle bootRun`만 할 때 상위 디렉터리(`../.env`)의 KEY=VALUE를 환경 변수로 넘긴다.
 */
tasks.named<BootRun>("bootRun") {
    val envFile = layout.projectDirectory.dir("..").file(".env").asFile
    if (envFile.isFile) {
        envFile.readLines()
            .map { it.trim() }
            .filter { it.isNotEmpty() && !it.startsWith("#") }
            .forEach { line ->
                val eq = line.indexOf('=')
                if (eq <= 0) return@forEach
                val key = line.substring(0, eq).trim()
                var value = line.substring(eq + 1).trim()
                if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith('\'') && value.endsWith('\''))) {
                    value = value.substring(1, value.length - 1)
                }
                environment(key, value)
            }
    }
}

