# DeepDetect - Deepfake Detection Mobile App

A React Native mobile application for detecting deepfakes in images and videos using AI technology.

## Features

- 🔐 **Secure Authentication** - Firebase Authentication with email/password
- 📱 **Cross-Platform** - Works on both iOS and Android
- 🖼️ **Image & Video Support** - Upload images or record videos for analysis
- 🤖 **AI-Powered Detection** - Uses EfficientNet-B0 model for accurate detection
- 📊 **Detailed Results** - Shows confidence scores and probability breakdowns
- 📚 **History Management** - View and manage your detection history
- ☁️ **Cloud Storage** - Firebase Firestore integration with offline support
- 🎨 **Modern UI** - Blue/white theme with Play Store-style design

## Tech Stack

- **Frontend**: React Native with Expo
- **Backend**: Flask API with EfficientNet-B0 model
- **Authentication**: Firebase Authentication
- **Database**: Firebase Firestore
- **Local Storage**: AsyncStorage
- **Navigation**: React Navigation
- **Camera**: Expo Camera
- **Image Picker**: Expo Image Picker

## Prerequisites

Before running this app, make sure you have:

1. **Node.js** (v16 or higher)
2. **npm** or **yarn**
3. **Expo CLI** (`npm install -g @expo/cli`)
4. **Firebase Project** with Authentication and Firestore enabled
5. **Flask Backend** running with the detection API

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd deep-detect-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Download your Firebase config
   - Update `src/services/firebase.ts` with your Firebase configuration

4. **Configure API Endpoint**
   - Update the `BASE_URL` in `src/constants/api.ts` to point to your Flask backend
   - Make sure your Flask API is running and accessible

## Running the App

1. **Start the development server**
   ```bash
   npm start
   ```

2. **Run on device/emulator**
   - For iOS: `npm run ios`
   - For Android: `npm run android`
   - For web: `npm run web`

## Project Structure

```
deep-detect-app/
├── src/
│   ├── components/          # Reusable UI components
│   ├── constants/           # App constants (colors, sizes, API config)
│   ├── contexts/            # React contexts (Auth)
│   ├── navigation/          # Navigation configuration
│   ├── screens/             # App screens
│   │   ├── auth/           # Authentication screens
│   │   ├── HomeScreen.tsx
│   │   ├── UploadScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   └── ResultScreen.tsx
│   ├── services/            # API and Firebase services
│   ├── types/               # TypeScript type definitions
│   └── utils/               # Utility functions
├── App.tsx                  # Main app component
└── package.json
```

## Configuration

### Firebase Setup

1. Create a new Firebase project
2. Enable Authentication with Email/Password provider
3. Enable Firestore Database
4. Get your Firebase config object
5. Update `src/services/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### API Configuration

Update `src/constants/api.ts` with your Flask backend URL:

```typescript
export const API_CONFIG = {
  BASE_URL: 'http://your-backend-url:5000',
  // ... other config
};
```

## Features Overview

### Authentication
- Email/password sign up and sign in
- Password reset functionality
- Persistent login sessions
- Secure user profile management

### Upload & Detection
- Three upload modes: General, Image, Video
- Image picker from gallery
- Video recording with camera
- Real-time upload progress
- AI-powered deepfake detection

### Results & History
- Detailed detection results with confidence scores
- Visual probability breakdowns
- Search and filter history
- Offline history persistence
- Result sharing and management

### Profile Management
- User profile editing
- Account settings
- History management
- Privacy controls

## API Integration

The app expects a Flask backend with the following endpoints:

- `POST /api/predict` - Upload media for detection
- `GET /api/health` - Health check endpoint

Expected request format for `/api/predict`:
```python
# Multipart form data with 'file' field
# Returns JSON response with prediction results
```

## File Size Limits

- **Images**: 5MB maximum
- **Videos**: 50MB maximum

## Security Features

- Firebase Authentication for secure user management
- HTTPS API calls
- No plaintext sensitive data storage
- Secure session handling
- Input validation and sanitization

## Performance Optimizations

- Lazy loading of screens
- Image compression before upload
- Efficient state management
- Offline data persistence
- Optimized navigation structure

## Troubleshooting

### Common Issues

1. **Firebase Connection Issues**
   - Verify Firebase configuration
   - Check internet connectivity
   - Ensure Firebase services are enabled

2. **API Connection Issues**
   - Verify backend URL in `api.ts`
   - Check if Flask server is running
   - Ensure CORS is configured on backend

3. **Camera/Permission Issues**
   - Grant camera permissions on device
   - Check if running on physical device (camera not available in simulator)

4. **Build Issues**
   - Clear Expo cache: `expo start -c`
   - Delete node_modules and reinstall
   - Check for TypeScript errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of a Final Year Project (FYP) and is for educational purposes.

## Support

For support and questions, please contact the development team or create an issue in the repository.
