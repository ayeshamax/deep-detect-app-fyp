# DeepDetect - Product Requirements Document (PRD)

## 1. Executive Summary
**Product Name:** DeepDetect  
**Type:** Mobile Application (React Native with Expo)  
**Project Context:** Final Year Project (FYP)  
**Version:** 1.0  
**Date:** October 2025  

DeepDetect is a **mobile deepfake detection app** that allows users to upload images and videos for authenticity analysis using a Flask backend powered by an EfficientNet-B0 model.  

The app integrates with:  
- **Flask API** for deepfake detection (real trained model, no mock).  
- **Firebase Authentication** for secure login/signup.  
- **Firebase Firestore** for storing history metadata.  
- **AsyncStorage** for offline persistence of history.  

The app will have a **modern, Play Store–style UI** with a professional **blue/white theme** and smooth navigation.  

---

## 2. Goals & Objectives
- Secure, real **user authentication** with Firebase.  
- **Seamless upload workflow** for both images and videos (gallery/record).  
- Display **real detection results** returned from Flask API (prediction + confidence).  
- Maintain **history with actual stored results** (Firestore + local cache).  
- Provide an intuitive, **professional-grade UI** optimized for mobile.  

---

## 3. Target Users
- **Students & Researchers** → analyzing deepfake datasets.  
- **General Users** → checking authenticity of media.  
- **Developers/Tech Enthusiasts** → testing AI-based detection systems.  

---

## 4. Technical Architecture
- **Frontend:** React Native (Expo managed workflow).  
- **Backend:** Flask API with EfficientNet-B0 model.  
- **Authentication & Database:** Firebase Authentication + Firestore.  
- **Local Storage:** AsyncStorage (offline persistence).  
- **Platforms:** Android + iOS.  

---

## 5. Features & Requirements

### 5.1 Authentication (Firebase, no mock data)
- **Login Screen**
  - Email/password login via Firebase Auth.  
  - Validation for empty/invalid inputs.  
- **Signup Screen**
  - Name, email, password → stored in Firebase Auth.  
  - Profile info stored in Firestore under user’s UID.  
- **Forgot Password**
  - Sends Firebase reset email.  
- **Session Persistence**
  - Use Firebase Auth persistence for auto-login on app restart.  

---

### 5.2 Navigation
Bottom tab navigation with 4 screens:  
1. **Home** → Welcome info, quick shortcut to upload.  
2. **Upload** → Media upload/recording system.  
3. **History** → Past results (from Firestore + local cache).  
4. **Profile** → User info, settings, logout.  

---

### 5.3 Upload Module
- **3 Tabs:**  
  1. **Upload (General):**
     - Pick any media file (image/video).  
     - Auto-detect file type.  
     - Show preview + filename + media icon.  
  2. **Image:**
     - Pick image from gallery.  
     - Preview before sending.  
  3. **Record (Video):**
     - Record video using native Expo camera.  
     - Save + preview before upload.  

- **Upload Progress Component:**  
  - **Dynamic text based on media type:**  
    - Image → “Uploading Image” / “Uploading and analyzing your image…”  
    - Video → “Uploading Video” / “Uploading and analyzing your video…”  
  - Show **filename** of uploaded media.  
  - Progress bar until API response is received.  

- **Backend Call:**  
  - Send media via `multipart/form-data` POST to Flask `/api/predict`.  
  - Parse real JSON response:  
    ```json
    {
      "prediction": "real",
      "confidence": 0.87
    }
    ```  

---

### 5.4 Detection Result Screen
- Displays **real API response**:  
  - Prediction (Real/Fake).  
  - Confidence percentage.  
  - Optional: class probabilities.  
- **UI Elements:**  
  - Large status badge (Green = Real, Red = Fake).  
  - Confidence progress bar/circle.  
- **Save Result:**  
  - Automatically store in Firestore under user’s UID.  
  - Cache copy in AsyncStorage for offline access.  

---

### 5.5 History Module
- **Source:** Firestore (cloud) + AsyncStorage (offline).  
- **Displays:**  
  - Thumbnail (image snapshot or video icon).  
  - File name.  
  - Date/time.  
  - Result (Real/Fake + confidence).  
- **Features:**  
  - Search bar → search by filename.  
  - Filters → Images only / Videos only.  
- **No dummy history** → only shows actual results saved after analysis.  

---

### 5.6 Profile Module
- Shows real Firebase user data:  
  - Name, email (from Firestore/Auth).  
- Options:  
  - Edit profile (update Firestore).  
  - Logout (clear session + AsyncStorage).  

---

## 6. UI/UX Requirements
- **Theme:** Blue (#1E88E5 primary) + White.  
- **Design Language:** Modern Play Store–style, minimalistic.  
- **Typography:** Roboto or Inter.  
- **Style Elements:**  
  - Rounded buttons, smooth shadows.  
  - Responsive layouts across devices.  
- **Accessibility:**  
  - Large touch targets.  
  - High contrast text.  

---

## 7. Non-Functional Requirements
- **Performance:**  
  - Image upload ≤ 5MB, video upload ≤ 50MB.  
  - History loads under 2s for 100+ records.  
- **Scalability:** Handles larger files with compression fallback.  
- **Reliability:** Local cache ensures history works offline.  
- **Security:**  
  - Firebase Auth secure sessions.  
  - HTTPS requests to Flask API.  
  - No plaintext sensitive storage.  

---

## 8. Success Metrics
- Authentication success > 90%.  
- Upload → analysis round trip under 5 seconds (average).  
- History persistence across app restarts.  
- Smooth navigation without lag on mid-tier devices.  

---

## 9. Risks & Mitigations
- **Large video uploads** → set max file size, compress video before upload.  
- **Poor internet connection** → implement retries + offline caching.  
- **Model misclassification** → display confidence score transparently.  

---

## 10. Deliverables
- Production-ready **Expo React Native app**.  
- Integrated with **Flask backend API** (live detection, no mock).  
- Firebase Authentication + Firestore (real auth & history).  
- AsyncStorage offline persistence.  
- Complete polished UI with professional theme.  
