import groovy.json.JsonSlurper

plugins {
    id("com.android.application")
}

// The version is the one in package.json. Google Play also wants a number that goes up
// with every upload, so 1.2.3 becomes 10203.
val packageJson = JsonSlurper().parse(rootDir.resolve("../package.json")) as Map<*, *>
val appVersion = packageJson["version"] as String

check(file("src/main/assets").exists()) { "Run \"npm run android:files\" first, in the main folder." }

android {
    namespace = "io.github.lochiz1516.irahanda"
    compileSdk = 36
    enableKotlin = false // the code is Java

    defaultConfig {
        applicationId = "io.github.lochiz1516.irahanda"
        minSdk = 27 // Android 8.1
        targetSdk = 36 // Android 16, which Google Play asks for
        versionCode = appVersion.split(".").fold(0) { code, part -> code * 100 + part.toInt() }
        versionName = appVersion
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.webkit:webkit:1.18.0")
}
