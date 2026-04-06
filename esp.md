# ESP32 Fingerprint Attendance API Documentation

This document outlines the simplified API for the ESP32 device.

## 📡 Base Configuration
- **Base URL**: ` http://10.40.54.1:5173`
- **Content-Type**: `application/json`
- **Authentication**: `device_id` only. No secret key needed.

---

## 🕒 1. Attendance Log
Record a match. The server fetches the precise time from **WorldTimeAPI** to ensure accuracy.

- **Path**: `/api/attendance`
- **Method**: `POST`
- **Payload**:
```json
{
  "finger_id": 15,
  "device_id": "ESP32-01"
}
```
- **Response**: `{ "status": true, "user_name": "...", "punch_type": "IN/OUT" }`

---

## 📝 2. Request Enrollment
When a new finger is captured, send it to the request queue. The Admin will later confirm it and assign a name via the Web Dashboard.

- **Path**: `/api/enrol`
- **Method**: `POST`
- **Payload**:
```json
{
  "finger_id": 22,
  "device_id": "ESP32-01"
}
```
- **Response**: `{ "status": true, "message": "Awaiting Admin confirmation..." }`

---

## 🛰️ 3. Polling & Commands
Check for Admin requests (like "Delete User").

- **GET Path**: `/api/devices/{device_id}/poll`
- **ACK Path**: `/api/devices/{device_id}/poll` (POST)
- **Payload (POST)**: `{ "command_id": 101, "status": "SUCCESS" }`
