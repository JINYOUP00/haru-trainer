plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "io.github.jinyoup00.harujelly"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.jinyoup00.harujelly"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }

    // The upload key comes from the build machine (GitHub secrets); without it the release build stays unsigned.
    val ksPath = System.getenv("HARU_KEYSTORE")
    signingConfigs {
        if (ksPath != null && file(ksPath).exists()) {
            create("upload") {
                storeFile = file(ksPath)
                storePassword = System.getenv("HARU_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("HARU_KEY_ALIAS")
                keyPassword = System.getenv("HARU_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("upload")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("com.android.installreferrer:installreferrer:2.2")
}
