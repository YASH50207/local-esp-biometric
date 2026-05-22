#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Adafruit_Fingerprint.h>

// ============ WiFi Credentials ============
const char* ssid = "realme7pro";           // Your WiFi SSID
const char* password = "yash200508";       // Your WiFi Password

// ============ Backend Server Configuration ============
const char* serverIP = "172.29.122.55";    // Your laptop IP
int serverPort = 3000;                     // Backend port (PORT 3000!)
const char* endpoint = "/api/attendance/mark";

// ============ Fingerprint Sensor Configuration ============
#define RX2_PIN 16
#define TX2_PIN 17
HardwareSerial mySerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

// ============ Setup ============
void setup() {
  Serial.begin(115200);
  delay(100);
  
  Serial.println("\n\n╔════════════════════════════════════════╗");
  Serial.println("║  ESP32 College Attendance System      ║");
  Serial.println("║  Fingerprint Scanner v2.0            ║");
  Serial.println("╚════════════════════════════════════════╝\n");

  // Initialize Fingerprint Sensor
  Serial.print("🔍 Initializing fingerprint sensor...");
  mySerial.begin(57600, SERIAL_8N1, RX2_PIN, TX2_PIN);
  finger.begin(57600);

  if (finger.verifyPassword()) {
    Serial.println(" ✅ FOUND!");
    finger.getParameters();
    Serial.print("📊 Sensor contains ");
    Serial.print(finger.templateCount);
    Serial.println(" templates (fingerprints enrolled)");
  } else {
    Serial.println(" ❌ NOT FOUND!");
    Serial.println("⚠️  Check wiring or sensor connection");
    while (1) { delay(1); }
  }

  // Connect to WiFi
  Serial.print("\n📶 Connecting to WiFi: ");
  Serial.print(ssid);
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println(" ✅ CONNECTED!");
    Serial.print("🌐 IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("📡 Connecting to server: ");
    Serial.print(serverIP);
    Serial.print(":");
    Serial.println(serverPort);
  } else {
    Serial.println(" ❌ FAILED!");
    Serial.println("⚠️  Check WiFi credentials");
    while (1) { delay(1); }
  }

  Serial.println("\n╔════════════════════════════════════════╗");
  Serial.println("║  Ready to scan fingerprints!          ║");
  Serial.println("║  Place your finger on the sensor      ║");
  Serial.println("╚════════════════════════════════════════╝\n");
}

// ============ Main Loop ============
void loop() {
  int fingerprintID = getFingerprintID();
  
  if (fingerprintID > 0) {
    Serial.println("\n📤 Sending to server...");
    sendAttendanceToServer(fingerprintID);
    
    Serial.println("\n⏳ Waiting 3 seconds...");
    delay(3000);
    
    Serial.println("\n═════════════════════════════════════════");
    Serial.println("Ready for next fingerprint scan...\n");
  } else {
    delay(50);
  }
}

// ============ Read Fingerprint ============
int getFingerprintID() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.fingerFastSearch();
  if (p == FINGERPRINT_OK) {
    Serial.println("\n🎯 FINGERPRINT MATCH FOUND!");
    Serial.print("   Fingerprint ID: #");
    Serial.print(finger.fingerID);
    Serial.print(" | Confidence: ");
    Serial.println(finger.confidence);
    return finger.fingerID;
  } 
  else if (p == FINGERPRINT_NOTFOUND) {
    Serial.print(".");  // Just a dot, don't spam
    return -1;
  } 
  else {
    Serial.println("❌ Sensor error");
    return -1;
  }
}

// ============ Send to Server ============
void sendAttendanceToServer(int fingerprintID) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi disconnected!");
    return;
  }

  HTTPClient http;
  
  // Build URL
  String url = "http://";
  url += serverIP;
  url += ":";
  url += serverPort;
  url += endpoint;
  
  Serial.print("🔗 URL: ");
  Serial.println(url);

  // Start HTTP connection
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(5000);  // 5 second timeout

  // Create JSON payload
  DynamicJsonDocument doc(256);
  doc["fingerprintId"] = fingerprintID;
  
  String jsonPayload;
  serializeJson(doc, jsonPayload);
  
  Serial.print("📨 Payload: ");
  Serial.println(jsonPayload);

  // Send POST request
  int httpResponseCode = http.POST(jsonPayload);

  if (httpResponseCode == 200) {
    Serial.println("✅ SUCCESS! Server accepted the scan");
    
    // Parse response
    String response = http.getString();
    Serial.print("📩 Response: ");
    Serial.println(response);
    
    DynamicJsonDocument responseDoc(512);
    DeserializationError error = deserializeJson(responseDoc, response);
    
    if (!error) {
      if (responseDoc["success"] == true) {
        Serial.println("🎉 Attendance marked successfully!");
      }
    }
  } 
  else if (httpResponseCode == 400) {
    Serial.println("❌ Bad request (invalid fingerprint ID?)");
    Serial.print("Response: ");
    Serial.println(http.getString());
  }
  else if (httpResponseCode == 404) {
    Serial.println("❌ Server not found or endpoint wrong");
    Serial.print("Check: ");
    Serial.print(serverIP);
    Serial.print(":");
    Serial.println(serverPort);
  }
  else if (httpResponseCode == -1) {
    Serial.println("❌ Connection timeout - server not responding");
    Serial.print("Make sure backend is running on ");
    Serial.print(serverIP);
    Serial.print(":");
    Serial.println(serverPort);
  }
  else {
    Serial.print("❌ Error code: ");
    Serial.println(httpResponseCode);
    Serial.print("Response: ");
    Serial.println(http.getString());
  }

  http.end();
}
